"use client";

import { useState, useMemo } from "react";
import { User, Invitation } from "@prisma/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPermissionsEditor } from "@/components/team/UserPermissionsEditor";
import { InviteMemberDialog } from "@/components/team/InviteMemberDialog";
import { PendingInvitationActions } from "@/components/team/PendingInvitationActions";
import { Search, Users, X, UserX, Clock } from "lucide-react";

interface TeamClientProps {
  members: User[];
  invitations: Invitation[];
}

const ROLES = ["ALL", "OWNER", "ADMIN", "MANAGER", "TECHNICIAN", "REQUESTER"] as const;

export function TeamClient({ members, invitations }: TeamClientProps) {
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      // Role filter
      if (selectedRole !== "ALL" && member.role !== selectedRole) {
        return false;
      }

      // Status filter
      if (selectedStatus !== "ALL" && member.status !== selectedStatus) {
        return false;
      }

      // Search query
      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const fullName = `${member.firstName || ""} ${member.lastName || ""}`.toLowerCase();
        const email = member.email.toLowerCase();
        return fullName.includes(query) || email.includes(query);
      }

      return true;
    });
  }, [members, search, selectedRole, selectedStatus]);

  const hasActiveFilters = search.trim() !== "" || selectedRole !== "ALL" || selectedStatus !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setSelectedRole("ALL");
    setSelectedStatus("ALL");
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your workspace members, roles, and granular module permissions.
          </p>
        </div>
        <InviteMemberDialog />
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or email address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10 text-sm bg-card"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-10 px-3 text-xs text-muted-foreground hover:text-foreground"
            >
              Clear filters
            </Button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted-foreground font-medium mr-1 text-[11px] uppercase tracking-wider">
            Role:
          </span>
          {ROLES.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                selectedRole === role
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {role === "ALL" ? "All Roles" : role}
            </button>
          ))}

          <div className="w-px h-4 bg-border mx-1 hidden sm:block" />

          <span className="text-muted-foreground font-medium mr-1 text-[11px] uppercase tracking-wider ml-1">
            Status:
          </span>
          {(["ALL", "ACTIVE", "SUSPENDED"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                selectedStatus === status
                  ? "bg-foreground text-background shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {status === "ALL" ? "All Statuses" : status}
            </button>
          ))}
        </div>
      </div>

      {/* Members List Card */}
      <div className="border rounded-xl bg-card text-card-foreground shadow-xs overflow-hidden">
        <div className="p-4 border-b bg-muted/20 flex items-center justify-between text-xs font-medium text-muted-foreground">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>
              {filteredMembers.length} {filteredMembers.length === 1 ? "Member" : "Members"}
              {hasActiveFilters && ` (filtered from ${members.length})`}
            </span>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
              <UserX className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-sm">No members match your criteria</h4>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Try adjusting your search terms or role filters to find the team member you are looking for.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs">
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-semibold text-xs">
                      {member.firstName?.[0] || member.email[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">
                      {member.firstName ? `${member.firstName} ${member.lastName || ""}` : member.email}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{member.email}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 w-full sm:w-auto pt-2.5 sm:pt-0 border-t sm:border-0 border-border/40 shrink-0">
                  <div className="flex items-center gap-2 sm:gap-4">
                    <Badge
                      variant={member.role === "OWNER" ? "default" : "secondary"}
                      className={`text-[10px] tracking-wider uppercase font-semibold ${
                        member.role === "OWNER"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : ""
                      }`}
                    >
                      {member.role}
                    </Badge>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          member.status === "ACTIVE"
                            ? "bg-emerald-500"
                            : member.status === "SUSPENDED"
                            ? "bg-amber-500"
                            : "bg-muted-foreground"
                        }`}
                      />
                      <span className="text-xs text-muted-foreground capitalize">
                        {member.status.toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <UserPermissionsEditor member={member} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Invitations Card */}
      {invitations.length > 0 && (
        <div className="border rounded-xl bg-card text-card-foreground shadow-xs overflow-hidden">
          <div className="p-4 border-b bg-muted/20 flex items-center justify-between text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>{invitations.length} Pending {invitations.length === 1 ? "Invitation" : "Invitations"}</span>
            </div>
          </div>
          <div className="divide-y">
            {invitations.map((invite) => (
              <div
                key={invite.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 hover:bg-muted/30 transition-colors"
              >
                <div>
                  <div className="font-medium text-sm">{invite.email}</div>
                  <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-2.5 items-center">
                    <Badge variant="secondary" className="text-[10px] uppercase font-semibold">
                      {invite.role}
                    </Badge>
                    <span>Invited {new Date(invite.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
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

