import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { prisma as globalDb } from "@/lib/db";
import { TeamClient } from "@/components/team/TeamClient";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await requireModuleAccess("team");

  const [teamMembers, pendingInvitations] = await Promise.all([
    globalDb.user.findMany({
      where: { tenantId: user.tenantId },
      select: {
        id: true,
        tenantId: true,
        email: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        role: true,
        status: true,
        permissions: true,
        emailVerifiedAt: true,
        departmentId: true,
        specialization: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { firstName: "asc" },
    }),
    globalDb.invitation.findMany({
      where: { tenantId: user.tenantId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const sanitizedMembers = teamMembers.map((m) => ({
    ...m,
    passwordHash: "",
  }));

  return <TeamClient members={sanitizedMembers as any} invitations={pendingInvitations} />;
}
