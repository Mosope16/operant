import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { prisma as globalDb } from "@/lib/db";
import { TeamClient } from "@/components/team/TeamClient";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await requireModuleAccess("team");

  const [teamMembers, pendingInvitations] = await Promise.all([
    globalDb.user.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { firstName: "asc" },
    }),
    globalDb.invitation.findMany({
      where: { tenantId: user.tenantId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return <TeamClient members={teamMembers} invitations={pendingInvitations} />;
}
