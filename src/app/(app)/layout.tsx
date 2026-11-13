import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AppLayoutClient } from "./AppLayoutClient";
import { prisma } from "@/lib/db";
import { cache } from "react";

export const dynamic = "force-dynamic";

const getCachedUserMemberships = cache(async (email: string) => {
  return prisma.user.findMany({
    where: { email, status: "ACTIVE" },
    include: {
      tenant: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });
});

export default async function OrgLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/signin");
  }

  const userMemberships = await getCachedUserMemberships(user.email);

  const workspaces = userMemberships.map((m) => ({
    tenantId: m.tenantId,
    tenantName: m.tenant.name,
    tenantSlug: m.tenant.slug,
    role: m.role,
  }));

  const cookieStore = await cookies();
  const initialCollapsed = cookieStore.get("operant_sidebar_collapsed")?.value === "true";

  return (
    <AppLayoutClient
      user={user}
      workspaces={workspaces}
      initialCollapsed={initialCollapsed}
    >
      {children}
    </AppLayoutClient>
  );
}
