"use client";

import { useState, useTransition } from "react";
import { User, UserRole, UserStatus } from "@prisma/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MoreVertical, RotateCcw, AlertCircle, ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { MODULE_REGISTRY, ROLE_PERMISSION_TEMPLATES } from "@/config/modules";
import { updateUserPermissions, updateUserStatusAction } from "@/app/actions/team";
import { useRouter } from "next/navigation";

export function UserPermissionsEditor({ member }: { member: User }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>(member.role);
  const [status, setStatus] = useState<UserStatus>(member.status);
  const [permissions, setPermissions] = useState<Set<string>>(new Set(member.permissions));
  const [error, setError] = useState<string | null>(null);

  const isOwner = member.role === "OWNER";

  // Check if current permissions match the template for the selected role
  const isCustom = (() => {
    if (isOwner) return false;
    const template = ROLE_PERMISSION_TEMPLATES[role as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
    if (template.length !== permissions.size) return true;
    for (const p of template) {
      if (!permissions.has(p)) return true;
    }
    return false;
  })();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setError(null);
      setRole(member.role);
      setStatus(member.status);
      setPermissions(new Set(member.permissions));
    }
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    const template = ROLE_PERMISSION_TEMPLATES[newRole as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
    setPermissions(new Set(template));
  };

  const resetToTemplate = () => {
    const template = ROLE_PERMISSION_TEMPLATES[role as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
    setPermissions(new Set(template));
  };

  const togglePermission = (perm: string) => {
    if (isOwner) return;
    setPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(perm)) {
        next.delete(perm);
      } else {
        next.add(perm);
      }
      return next;
    });
  };

  const handleSave = () => {
    if (isOwner) {
      setOpen(false);
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        // 1. Update permissions and role if changed
        const permissionsChanged =
          role !== member.role ||
          permissions.size !== member.permissions.length ||
          member.permissions.some((p) => !permissions.has(p));

        if (permissionsChanged) {
          await updateUserPermissions(member.id, role, Array.from(permissions));
        }

        // 2. Update status if changed
        if (status !== member.status) {
          await updateUserStatusAction(member.id, status);
        }

        setOpen(false);
        router.refresh();
      } catch (err: any) {
        setError(err.message || "Failed to update member settings.");
      }
    });
  };

  const modules = Object.values(MODULE_REGISTRY).filter(
    (m) => m.enabled || permissions.has(m.viewPermission)
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/[0.06]" />}>
        <MoreVertical className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent
        className="w-[calc(100vw-1.5rem)] sm:max-w-xl max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl"
      >
        <div className="p-5 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground tracking-tight pr-6">
              Edit Team Member
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 p-5 sm:p-6 no-scrollbar">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Member Info */}
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground tracking-tight">
              {member.firstName ? `${member.firstName} ${member.lastName || ""}` : member.email}
            </h2>
            <p className="text-xs font-mono text-muted-foreground">{member.email}</p>
          </div>

          {/* Account Status */}
          <div className="space-y-2 pt-2 border-t border-white/[0.06]">
            <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase font-mono">
              Account Status
            </Label>
            {isOwner ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.08]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Active (Workspace Owner cannot be suspended)</span>
              </div>
            ) : (
              <div className="space-y-2">
                <Select value={status} onValueChange={(val) => setStatus(val as UserStatus)}>
                  <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select account status" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="ACTIVE" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Active (Full platform access)
                      </span>
                    </SelectItem>
                    <SelectItem value="SUSPENDED" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        Suspended (Access locked, sessions terminated)
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>

                {status === "SUSPENDED" && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Suspending this account immediately revokes login credentials and terminates all active sessions.
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Role Selection */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase font-mono">
                Role Template
              </Label>
              {isCustom && !isOwner && (
                <Badge variant="outline" className="rounded-full text-[10px] font-mono text-amber-400 border-amber-500/30 bg-amber-500/10">
                  Custom access
                </Badge>
              )}
            </div>

            {isOwner ? (
              <div className="p-3 border border-white/[0.08] rounded-xl bg-white/[0.02] text-xs font-medium text-muted-foreground">
                Workspace Owner (Full Unrestricted Access)
              </div>
            ) : (
              <Select value={role} onValueChange={(val) => handleRoleChange(val as UserRole)}>
                <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                  <SelectItem value="ADMIN" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Admin</SelectItem>
                  <SelectItem value="MANAGER" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Manager</SelectItem>
                  <SelectItem value="TECHNICIAN" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Technician</SelectItem>
                  <SelectItem value="REQUESTER" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Requester</SelectItem>
                </SelectContent>
              </Select>
            )}

            {isCustom && !isOwner && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-7 text-muted-foreground hover:text-foreground -ml-2"
                onClick={resetToTemplate}
              >
                <RotateCcw className="w-3 h-3 mr-1.5" />
                Reset to {role.toLowerCase()} template
              </Button>
            )}
          </div>

          {/* Module View Access */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase font-mono">
              Module View Access
            </Label>
            <div className="space-y-2.5">
              {modules.map((m) => {
                const checked = isOwner || permissions.has(m.viewPermission);
                return (
                  <div key={m.viewPermission} className="flex items-center space-x-2.5">
                    <Checkbox
                      id={m.viewPermission}
                      checked={checked}
                      disabled={isOwner}
                      onCheckedChange={() => togglePermission(m.viewPermission)}
                      className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                    />
                    <Label
                      htmlFor={m.viewPermission}
                      className={`text-xs font-medium leading-none cursor-pointer ${
                        !checked ? "text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {m.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Module Admin / Manage Rights */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase font-mono">
              Management & Editing Rights
            </Label>
            <div className="space-y-2.5">
              {modules.map((m) => {
                if (!m.managePermission) return null;
                const viewChecked = isOwner || permissions.has(m.viewPermission);
                const checked = isOwner || permissions.has(m.managePermission);

                return (
                  <div key={m.managePermission} className="flex items-center space-x-2.5">
                    <Checkbox
                      id={m.managePermission}
                      checked={checked}
                      disabled={isOwner || (!viewChecked && !checked)}
                      onCheckedChange={() => togglePermission(m.managePermission!)}
                      className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                    />
                    <Label
                      htmlFor={m.managePermission}
                      className={`text-xs font-medium leading-none cursor-pointer ${
                        !checked ? "text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      Manage {m.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shrink-0 p-3.5 sm:p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 z-10">
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={isPending}
            className="w-full sm:w-auto h-9 text-xs hover:bg-white/[0.08] hover:text-foreground"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isPending || isOwner}
            className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white min-w-[120px] shadow-md shadow-emerald-950/40 border border-emerald-400/20"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}