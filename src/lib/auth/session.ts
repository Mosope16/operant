import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/db";
import { User } from "@prisma/client";
import { ROLE_PERMISSION_TEMPLATES } from "@/config/modules";
import { cookies } from "next/headers";
import { cache } from "react";

/**
 * Reads the Neon Auth session from the incoming request,
 * then resolves the corresponding Operant User record from our database.
 * If the user authenticated in Neon Auth but doesn't have an Operant User record yet
 * (e.g. first-time sign-in or direct registration), this gracefully links them
 * to their invited workspace or provisions a default tenant workspace.
 *
 * Supports multi-tenant workspace switching via the 'operant_active_tenant' cookie.
 *
 * Returns null if there is no active session.
 */
let testSessionUser: User | null | undefined = undefined;
let testAuthSession: { user?: { email: string; name?: string } } | null | undefined = undefined;
let testActiveTenantId: string | null | undefined = undefined;

export function __setTestSessionUser(user: User | null | undefined) {
  testSessionUser = user;
}

export function __setTestAuthSession(session: { user?: { email: string; name?: string } } | null | undefined) {
  testAuthSession = session;
}

export function __setTestActiveTenantId(tenantId: string | null | undefined) {
  testActiveTenantId = tenantId;
}

export async function getAuthSession(): Promise<{ data: { user?: { email: string; name?: string } } | null }> {
  if (testAuthSession !== undefined) {
    return { data: testAuthSession };
  }
  try {
    const session = await auth.getSession();
    return session as any;
  } catch {
    return { data: null };
  }
}

export const getSessionUser: () => Promise<User | null> = cache(
  async function getSessionUser(): Promise<User | null> {
    if (testSessionUser !== undefined) {
      return testSessionUser;
    }

  try {
    const { data: session } = await getAuthSession();

    if (!session?.user?.email) return null;

    const email = session.user.email.toLowerCase();

    // Check for active tenant cookie
    let activeTenantId: string | undefined = undefined;
    if (testActiveTenantId !== undefined) {
      activeTenantId = testActiveTenantId || undefined;
    } else {
      try {
        const cookieStore = await cookies();
        activeTenantId = cookieStore.get("operant_active_tenant")?.value;
      } catch {
        // Outside request scope
      }
    }

    let user: User | null = null;

    // 1. If an active workspace cookie is present, resolve user in that tenant
    if (activeTenantId) {
      user = await prisma.user.findFirst({
        where: {
          email,
          tenantId: activeTenantId,
          status: "ACTIVE",
        },
      });
    }

    // 2. If no cookie or not found in specified workspace, resolve first ACTIVE workspace
    if (!user) {
      user = await prisma.user.findFirst({
        where: {
          email,
          status: "ACTIVE",
        },
        orderBy: { createdAt: "asc" },
      });
    }

    if (user) {
      return user;
    }

    // 3. If user has records but none are ACTIVE (e.g. SUSPENDED or INACTIVE),
    // return the inactive record so getAuthenticatedUser() triggers redirect to /signin?error=inactive
    const inactiveUser = await prisma.user.findFirst({
      where: { email },
      orderBy: { updatedAt: "desc" },
    });
    if (inactiveUser) {
      return inactiveUser;
    }

    // 4. Check if there is a pending invitation for this email
    const pendingInvite = await prisma.invitation.findFirst({
      where: { email, status: "PENDING" },
    });

    const nameParts = (session.user.name || "User").trim().split(" ");
    const firstName = nameParts[0] || "User";
    const lastName = nameParts.slice(1).join(" ") || "";

    if (pendingInvite && pendingInvite.expiresAt > new Date()) {
      // Auto-join invited tenant with appropriate role permissions
      const rolePermissions = ROLE_PERMISSION_TEMPLATES[pendingInvite.role as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
      user = await prisma.user.create({
        data: {
          tenantId: pendingInvite.tenantId,
          email,
          passwordHash: "",
          firstName,
          lastName,
          role: pendingInvite.role,
          permissions: [...rolePermissions],
          status: "ACTIVE",
        },
      });

      await prisma.invitation.update({
        where: { id: pendingInvite.id },
        data: { status: "ACCEPTED" },
      });

      try {
        const cookieStore = await cookies();
        cookieStore.set("operant_active_tenant", pendingInvite.tenantId, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        });
      } catch {
        // Outside request scope
      }

      return user ?? null;
    }

    // 5. Otherwise, auto-provision default workspace for this new user
    const companyName = `${firstName}'s Workspace`;
    const slug = `${firstName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    const tenant = await prisma.tenant.create({
      data: { name: companyName, slug },
    });

    user = await prisma.user.create({
      data: {
        tenantId: tenant.id,
        email,
        passwordHash: "",
        firstName,
        lastName,
        role: "OWNER",
        permissions: [...ROLE_PERMISSION_TEMPLATES.OWNER],
        status: "ACTIVE",
      },
    });

    await prisma.assetCategory.createMany({
      data: [
        { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
        { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
        { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
      ],
    });

    try {
      const cookieStore = await cookies();
      cookieStore.set("operant_active_tenant", tenant.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    } catch {
      // Outside request scope
    }

    return user ?? null;
  } catch (error: any) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE" || error?.message?.includes("DYNAMIC_SERVER_USAGE")) {
      throw error;
    }
    console.error("[Auth] Error resolving session user:", error);
    return null;
  }
});

/**
 * @deprecated Neon Auth handles session creation internally.
 * Kept as a no-op so legacy imports don't break.
 */
export async function createSession(_userId: string): Promise<void> {
  void _userId;
}

/**
 * @deprecated Use authClient.signOut() from client side or POST /api/auth/sign-out.
 * Kept as a no-op so legacy imports don't break.
 */
export async function destroySession(): Promise<void> {
  // No-op: handled by Neon Auth
}

/**
 * Invalidate all active sessions for a user across both Better Auth provider
 * session storage and legacy session tables.
 */
export async function invalidateAllUserSessions(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  try {
    // 1. Purge provider-side active sessions from Better Auth / Neon Auth session store
    if ((prisma as any).betterAuthUser?.findUnique) {
      const authUser = await (prisma as any).betterAuthUser.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (authUser && (prisma as any).betterAuthSession?.deleteMany) {
        await (prisma as any).betterAuthSession.deleteMany({
          where: { userId: authUser.id },
        });
      }
    }

    // 2. Also purge legacy Session table rows for backward-compatibility
    const users = await prisma.user.findMany({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    const userIds = users.map((u) => u.id);
    if (userIds.length > 0) {
      await prisma.session.deleteMany({
        where: { userId: { in: userIds } },
      });
    }
  } catch (error) {
    console.error("[Auth] Failed to invalidate sessions for user:", error);
  }
}
