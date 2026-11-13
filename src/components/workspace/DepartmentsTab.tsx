"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createDepartmentAction,
  updateDepartmentAction,
  deleteDepartmentAction,
} from "@/app/actions/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Building2,
  Plus,
  Pencil,
  Trash2,
  Users,
  HardDrive,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export interface DepartmentItem {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    users: number;
    assets: number;
    locations: number;
  };
}

interface DepartmentsTabProps {
  departments: DepartmentItem[];
}

export function DepartmentsTab({ departments }: DepartmentsTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDesc, setCreateDesc] = useState("");

  // Edit modal state
  const [editDept, setEditDept] = useState<DepartmentItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // Delete modal state
  const [deleteDept, setDeleteDept] = useState<DepartmentItem | null>(null);

  // In-tab notification
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!createName.trim()) {
      setModalError("Department name is required.");
      return;
    }

    startTransition(async () => {
      const res = await createDepartmentAction({
        name: createName.trim(),
        description: createDesc.trim() || undefined,
      });

      if (res.success) {
        setCreateOpen(false);
        setCreateName("");
        setCreateDesc("");
        setFeedback({ type: "success", message: `Department created successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to create department.");
      }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDept) return;
    setModalError(null);

    if (!editName.trim()) {
      setModalError("Department name is required.");
      return;
    }

    startTransition(async () => {
      const res = await updateDepartmentAction(editDept.id, {
        name: editName.trim(),
        description: editDesc.trim() || undefined,
      });

      if (res.success) {
        setEditDept(null);
        setFeedback({ type: "success", message: `Department updated successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to update department.");
      }
    });
  };

  const handleDelete = () => {
    if (!deleteDept) return;
    setModalError(null);

    startTransition(async () => {
      const res = await deleteDepartmentAction(deleteDept.id);
      if (res.success) {
        setDeleteDept(null);
        setFeedback({ type: "success", message: `Department "${deleteDept.name}" deleted.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to delete department.");
      }
    });
  };

  const openEdit = (dept: DepartmentItem) => {
    setEditDept(dept);
    setEditName(dept.name);
    setEditDesc(dept.description || "");
    setModalError(null);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Departments</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Organize teams, assets, and locations into functional operational units.
          </p>
        </div>
        <Button
          onClick={() => {
            setCreateOpen(true);
            setModalError(null);
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Department
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl flex items-center justify-between gap-3 text-sm border backdrop-blur-md animate-in fade-in duration-200 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-destructive/10 border-destructive/20 text-destructive"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFeedback(null)}
            className="h-6 px-2 text-xs hover:bg-transparent"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Departments List */}
      {departments.length === 0 ? (
        <div className="border border-dashed border-white/[0.12] rounded-2xl p-12 text-center bg-card/30 backdrop-blur-md relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No departments yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-5">
            Create departments like &ldquo;Maintenance&rdquo;, &ldquo;Operations&rdquo;, or &ldquo;Production&rdquo; to structure assignments.
          </p>
          <Button
            onClick={() => setCreateOpen(true)}
            variant="outline"
            className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Create First Department
          </Button>
        </div>
      ) : (
        <div className="border border-white/[0.08] rounded-xl bg-card/40 backdrop-blur-md shadow-xs overflow-hidden">
          <div className="divide-y divide-white/[0.06]">
            {departments.map((dept) => (
              <div
                key={dept.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-emerald-500/[0.03] transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-base text-foreground">{dept.name}</span>
                  </div>
                  {dept.description ? (
                    <p className="text-sm text-muted-foreground line-clamp-2">{dept.description}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No description provided</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md font-mono text-[11px]">
                      <Users className="w-3 h-3 text-emerald-400" />
                      {dept._count.users} {dept._count.users === 1 ? "member" : "members"}
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md font-mono text-[11px]">
                      <HardDrive className="w-3 h-3 text-emerald-400" />
                      {dept._count.assets} {dept._count.assets === 1 ? "asset" : "assets"}
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md font-mono text-[11px]">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      {dept._count.locations} {dept._count.locations === 1 ? "location" : "locations"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(dept)}
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteDept(dept);
                      setModalError(null);
                    }}
                    className="h-8 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto bg-popover/95 border-emerald-500/25 backdrop-blur-2xl shadow-2xl rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />
          <form onSubmit={handleCreate}>
            <DialogHeader>
              <DialogTitle className="text-foreground">Add Department</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="createDeptName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Department Name *
                </Label>
                <Input
                  id="createDeptName"
                  placeholder="e.g. Electrical Engineering, Facility Ops"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="createDeptDesc" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description
                </Label>
                <Input
                  id="createDeptDesc"
                  placeholder="Operational scope or primary responsibilities"
                  value={createDesc}
                  onChange={(e) => setCreateDesc(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !createName.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 min-w-[100px]"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editDept} onOpenChange={(open) => !open && setEditDept(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto bg-popover/95 border-emerald-500/25 backdrop-blur-2xl shadow-2xl rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />
          <form onSubmit={handleUpdate}>
            <DialogHeader>
              <DialogTitle className="text-foreground">Edit Department</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editDeptName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Department Name *
                </Label>
                <Input
                  id="editDeptName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="editDeptDesc" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description
                </Label>
                <Input
                  id="editDeptDesc"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditDept(null)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending || !editName.trim()}
                className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 min-w-[100px]"
              >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteDept} onOpenChange={(open) => !open && setDeleteDept(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto bg-popover/95 border-destructive/30 backdrop-blur-2xl shadow-2xl rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-destructive/40 to-transparent pointer-events-none" />
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Delete Department
            </DialogTitle>
          </DialogHeader>

          {modalError && (
            <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          <div className="py-3 text-sm text-muted-foreground space-y-2">
            <p>
              Are you sure you want to delete <strong className="text-foreground">&ldquo;{deleteDept?.name}&rdquo;</strong>?
            </p>
            {(deleteDept?._count.users || 0) > 0 || (deleteDept?._count.assets || 0) > 0 ? (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-xs space-y-1">
                <p className="font-semibold">Notice:</p>
                <p>
                  This department currently has {deleteDept?._count.users} user(s) and {deleteDept?._count.assets} asset(s).
                  Deleting this department will unassign them without deleting the records themselves.
                </p>
              </div>
            ) : null}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteDept(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
              className="min-w-[100px]"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

