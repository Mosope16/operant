import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/db";
import { User } from "@prisma/client";

/**
 * Reads the Neon Auth session from the incoming request,
 * then resolves the corresponding Operant User record from our database.
 * If the user authenticated in Neon Auth but doesn't have an Operant User record yet
 * (e.g. first-time Google sign-in or direct registration), this gracefully links them
 * to their invited workspace or provisions a default tenant workspace.
 *
 * Returns null if there is no active session.
 */
export async function getSessionUser(): Promise<User | null> {
  try {
    const { data: session } = await auth.getSession();

    if (!session?.user?.email) return null;

    const email = session.user.email.toLowerCase();

    // Look up our app-level User by email
    let user = await prisma.user.findFirst({
      where: { email },
    });

    if (user) {
      return user;
    }

    // Check if there is a pending invitation for this email
    const pendingInvite = await prisma.invitation.findFirst({
      where: { email, status: "PENDING" },
    });

    const nameParts = (session.user.name || "User").trim().split(" ");
    const firstName = nameParts[0] || "User";
    const lastName = nameParts.slice(1).join(" ") || "";

    if (pendingInvite && pendingInvite.expiresAt > new Date()) {
      // Auto-join invited tenant
      await prisma.$transaction(async (tx) => {
        user = await tx.user.create({
          data: {
            tenantId: pendingInvite.tenantId,
            email,
            passwordHash: "",
            firstName,
            lastName,
            role: pendingInvite.role,
            status: "ACTIVE",
          },
        });

        await tx.invitation.update({
          where: { id: pendingInvite.id },
          data: { status: "ACCEPTED" },
        });
      });
      return user ?? null;
    }

    // Otherwise, auto-provision default workspace for this new user
    const companyName = `${firstName}'s Workspace`;
    const slug = `${firstName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: { name: companyName, slug },
      });

      user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email,
          passwordHash: "",
          firstName,
          lastName,
          role: "OWNER",
          status: "ACTIVE",
        },
      });

      await tx.assetCategory.createMany({
        data: [
          { tenantId: tenant.id, name: "HVAC", description: "Heating, Ventilation, and Air Conditioning" },
          { tenantId: tenant.id, name: "Electrical", description: "Electrical systems and panels" },
          { tenantId: tenant.id, name: "Plumbing", description: "Water and plumbing infrastructure" },
        ],
      });
    });

    return user ?? null;
  } catch (error: any) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE" || error?.message?.includes("DYNAMIC_SERVER_USAGE")) {
      throw error;
    }
    console.error("[Auth] Error resolving session user:", error);
    return null;
  }
}

/**
 * @deprecated Neon Auth handles session creation internally.
 * Kept as a no-op so legacy imports don't break.
 */
export async function createSession(_userId: string): Promise<void> {
  // No-op: handled by Neon Auth
}

/**
 * @deprecated Use authClient.signOut() from client side or POST /api/auth/sign-out.
 * Kept as a no-op so legacy imports don't break.
 */
export async function destroySession(): Promise<void> {
  // No-op: handled by Neon Auth
}

/**
 * Invalidate all sessions for a user.
 */
export async function invalidateAllUserSessions(_email: string): Promise<void> {
  // Managed by Neon Auth
}
