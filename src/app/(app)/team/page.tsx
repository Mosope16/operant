import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { prisma as globalDb } from "@/lib/db";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { UserPermissionsEditor } from "@/components/team/UserPermissionsEditor";
import { InviteMemberDialog } from "@/components/team/InviteMemberDialog";
import { PendingInvitationActions } from "@/components/team/PendingInvitationActions";

export default async function TeamPage() {
  const user = await requireModuleAccess("team");
  
  const teamMembers = await globalDb.user.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { firstName: "asc" }
  });

  const pendingInvitations = await globalDb.invitation.findMany({
    where: { tenantId: user.tenantId, status: "PENDING" },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground mt-1">Manage your Operant workspace members and access.</p>
        </div>
        <InviteMemberDialog />
      </div>

      <div className="border rounded-xl bg-card text-card-foreground shadow-sm">
        <div className="p-4 border-b bg-muted/20">
          <h3 className="font-medium text-sm text-muted-foreground">{teamMembers.length} Members</h3>
        </div>
        <div className="divide-y">
          {teamMembers.map(member => (
            <div key={member.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarFallback className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-semibold">
                    {member.firstName?.[0] || member.email[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{member.firstName ? `${member.firstName} ${member.lastName || ''}` : member.email}</div>
                  <div className="text-sm text-muted-foreground">{member.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <Badge variant={member.role === "OWNER" ? "default" : "secondary"} className={member.role === "OWNER" ? "bg-emerald-600 hover:bg-emerald-700" : ""}>
                  {member.role}
                </Badge>
                <div className="text-sm text-muted-foreground capitalize hidden sm:block w-16">
                  {member.status.toLowerCase()}
                </div>
                <UserPermissionsEditor member={member} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {pendingInvitations.length > 0 && (
        <div className="border rounded-xl bg-card text-card-foreground shadow-sm">
          <div className="p-4 border-b bg-muted/20">
            <h3 className="font-medium text-sm text-muted-foreground">{pendingInvitations.length} Pending Invitations</h3>
          </div>
          <div className="divide-y">
            {pendingInvitations.map(invite => (
              <div key={invite.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 hover:bg-muted/30 transition-colors">
                <div>
                  <div className="font-medium">{invite.email}</div>
                  <div className="text-sm text-muted-foreground mt-1 flex gap-3 items-center">
                    <Badge variant="secondary" className="text-[10px] uppercase">{invite.role}</Badge>
                    <span>Invited {new Date(invite.createdAt).toLocaleDateString()}</span>
                    <span>Expires {new Date(invite.expiresAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <PendingInvitationActions invitationId={invite.id} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
