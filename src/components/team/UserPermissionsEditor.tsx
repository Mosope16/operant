"use client";

import { useState, useTransition } from "react";
import { User, UserRole } from "@prisma/client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { MoreVertical, RotateCcw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { MODULE_REGISTRY, ROLE_PERMISSION_TEMPLATES } from "@/config/modules";
import { updateUserPermissions } from "@/app/actions/team";
import { useRouter } from "next/navigation";

export function UserPermissionsEditor({ member }: { member: User }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>(member.role);
  const [permissions, setPermissions] = useState<Set<string>>(new Set(member.permissions));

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

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    // When changing role, auto-apply the new template
    const template = ROLE_PERMISSION_TEMPLATES[newRole as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
    setPermissions(new Set(template));
  };

  const resetToTemplate = () => {
    const template = ROLE_PERMISSION_TEMPLATES[role as keyof typeof ROLE_PERMISSION_TEMPLATES] || [];
    setPermissions(new Set(template));
  };

  const togglePermission = (perm: string) => {
    if (isOwner) return; // Owners have all access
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

    startTransition(async () => {
      try {
        await updateUserPermissions(member.id, role, Array.from(permissions));
        setOpen(false);
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to update permissions");
      }
    });
  };

  // Organize modules into a list
  const modules = Object.values(MODULE_REGISTRY).filter((m) => m.enabled || permissions.has(m.viewPermission));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
        <MoreVertical className="h-4 w-4" />
      </SheetTrigger>
      <SheetContent className="sm:max-w-md w-[480px] bg-background border-l border-border p-0 flex flex-col" side="right">
        <div className="p-6 relative border-b border-border/50 shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold text-foreground tracking-tight">Edit Member</SheetTitle>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto space-y-8 p-6">
          {/* Member Info */}
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">{member.firstName} {member.lastName}</h2>
            <p className="text-sm text-muted-foreground mt-1">{member.email}</p>
          </div>

          {/* Role Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
                Role Template
              </Label>
              {isCustom && !isOwner && (
                <span className="text-xs font-semibold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                  Custom access
                </span>
              )}
            </div>

            {isOwner ? (
              <div className="p-3 border rounded-md bg-muted/50 text-sm font-medium">
                Workspace Owner (Full Access)
              </div>
            ) : (
              <Select value={role} onValueChange={(val) => handleRoleChange(val as UserRole)}>
                <SelectTrigger className="bg-muted border-border focus:ring-emerald-500">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="bg-muted border-border">
                  <SelectItem value="ADMIN" className="focus:bg-emerald-500/10 focus:text-emerald-500">Admin</SelectItem>
                  <SelectItem value="MANAGER" className="focus:bg-emerald-500/10 focus:text-emerald-500">Manager</SelectItem>
                  <SelectItem value="TECHNICIAN" className="focus:bg-emerald-500/10 focus:text-emerald-500">Technician</SelectItem>
                  <SelectItem value="REQUESTER" className="focus:bg-emerald-500/10 focus:text-emerald-500">Requester</SelectItem>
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

          {/* Module Access */}
          <div className="space-y-4">
            <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
              Module Access
            </Label>
            <div className="space-y-3 p-1">
              {modules.map((m) => {
                const checked = isOwner || permissions.has(m.viewPermission);
                return (
                  <div key={m.viewPermission} className="flex items-center space-x-3">
                    <Checkbox
                      id={m.viewPermission}
                      checked={checked}
                      disabled={isOwner}
                      onCheckedChange={() => togglePermission(m.viewPermission)}
                      className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                    />
                    <Label
                      htmlFor={m.viewPermission}
                      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed ${!checked ? 'text-muted-foreground' : 'text-foreground'}`}
                    >
                      {m.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admin Rights */}
          <div className="space-y-4">
            <Label className="text-xs font-bold text-muted-foreground tracking-wider uppercase">
              Admin Rights
            </Label>
            <div className="space-y-3 p-1">
              {modules.map((m) => {
                if (!m.managePermission) return null;
                const checked = isOwner || permissions.has(m.managePermission);
                
                // If they don't even have view access, they shouldn't realistically have manage access
                // But we just render the checkbox and they can toggle it. Maybe disable if !view?
                // For MVP, simple toggle.
                const viewChecked = isOwner || permissions.has(m.viewPermission);

                return (
                  <div key={m.managePermission} className="flex items-center space-x-3">
                    <Checkbox
                      id={m.managePermission}
                      checked={checked}
                      disabled={isOwner || (!viewChecked && !checked)} // Disable manage if view is unchecked
                      onCheckedChange={() => togglePermission(m.managePermission!)}
                      className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                    />
                    <Label
                      htmlFor={m.managePermission}
                      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed ${!checked ? 'text-muted-foreground' : 'text-foreground'}`}
                    >
                      Manage {m.label}
                    </Label>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="shrink-0 p-6 bg-background border-t border-border flex justify-end gap-3 z-10">
          <Button variant="ghost" onClick={() => setOpen(false)} className="hover:bg-muted hover:text-foreground">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isPending || isOwner} className="bg-emerald-600 hover:bg-emerald-700 text-foreground min-w-[120px]">
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
