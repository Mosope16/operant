"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createLocationAction,
  updateLocationAction,
  deleteLocationAction,
} from "@/app/actions/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  HardDrive,
  Building2,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export interface LocationItem {
  id: string;
  name: string;
  building: string | null;
  floor: string | null;
  description: string | null;
  departmentId: string | null;
  department: {
    id: string;
    name: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
  _count: {
    assets: number;
  };
}

interface LocationsTabProps {
  locations: LocationItem[];
  departments: { id: string; name: string }[];
}

export function LocationsTab({ locations, departments }: LocationsTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createBuilding, setCreateBuilding] = useState("");
  const [createFloor, setCreateFloor] = useState("");
  const [createDeptId, setCreateDeptId] = useState<string>("none");
  const [createDesc, setCreateDesc] = useState("");

  // Edit modal state
  const [editLoc, setEditLoc] = useState<LocationItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editBuilding, setEditBuilding] = useState("");
  const [editFloor, setEditFloor] = useState("");
  const [editDeptId, setEditDeptId] = useState<string>("none");
  const [editDesc, setEditDesc] = useState("");

  // Delete modal state
  const [deleteLoc, setDeleteLoc] = useState<LocationItem | null>(null);

  // In-tab notifications & modal error
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!createName.trim()) {
      setModalError("Location name is required.");
      return;
    }

    startTransition(async () => {
      const res = await createLocationAction({
        name: createName.trim(),
        building: createBuilding.trim() || undefined,
        floor: createFloor.trim() || undefined,
        departmentId: createDeptId !== "none" ? createDeptId : undefined,
        description: createDesc.trim() || undefined,
      });

      if (res.success) {
        setCreateOpen(false);
        setCreateName("");
        setCreateBuilding("");
        setCreateFloor("");
        setCreateDeptId("none");
        setCreateDesc("");
        setFeedback({ type: "success", message: `Location created successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to create location.");
      }
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLoc) return;
    setModalError(null);

    if (!editName.trim()) {
      setModalError("Location name is required.");
      return;
    }

    startTransition(async () => {
      const res = await updateLocationAction(editLoc.id, {
        name: editName.trim(),
        building: editBuilding.trim() || undefined,
        floor: editFloor.trim() || undefined,
        departmentId: editDeptId !== "none" ? editDeptId : undefined,
        description: editDesc.trim() || undefined,
      });

      if (res.success) {
        setEditLoc(null);
        setFeedback({ type: "success", message: `Location updated successfully.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to update location.");
      }
    });
  };

  const handleDelete = () => {
    if (!deleteLoc) return;
    setModalError(null);

    startTransition(async () => {
      const res = await deleteLocationAction(deleteLoc.id);
      if (res.success) {
        setDeleteLoc(null);
        setFeedback({ type: "success", message: `Location "${deleteLoc.name}" deleted.` });
        router.refresh();
      } else {
        setModalError(res.error || "Failed to delete location.");
      }
    });
  };

  const openEdit = (loc: LocationItem) => {
    setEditLoc(loc);
    setEditName(loc.name);
    setEditBuilding(loc.building || "");
    setEditFloor(loc.floor || "");
    setEditDeptId(loc.departmentId || "none");
    setEditDesc(loc.description || "");
    setModalError(null);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Locations</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Track physical plants, buildings, warehouses, and equipment rooms.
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
          Add Location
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

      {/* Locations List */}
      {locations.length === 0 ? (
        <div className="border border-dashed border-white/[0.12] rounded-2xl p-12 text-center bg-card/30 backdrop-blur-md relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">No locations configured</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1 mb-5">
            Add sites like &ldquo;Main Plant - Building A&rdquo;, &ldquo;Boiler Room #2&rdquo;, or &ldquo;Warehouse North&rdquo;.
          </p>
          <Button
            onClick={() => setCreateOpen(true)}
            variant="outline"
            className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add First Location
          </Button>
        </div>
      ) : (
        <div className="border border-white/[0.08] rounded-xl bg-card/40 backdrop-blur-md shadow-xs overflow-hidden">
          <div className="divide-y divide-white/[0.06]">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-emerald-500/[0.03] transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-semibold text-base text-foreground">{loc.name}</span>
                    {loc.building && (
                      <span className="text-[11px] font-mono bg-white/[0.04] px-2 py-0.5 rounded-md border border-white/[0.08] text-muted-foreground">
                        Bldg: {loc.building}
                      </span>
                    )}
                    {loc.floor && (
                      <span className="text-[11px] font-mono bg-white/[0.04] px-2 py-0.5 rounded-md border border-white/[0.08] text-muted-foreground">
                        Floor: {loc.floor}
                      </span>
                    )}
                  </div>
                  {loc.description ? (
                    <p className="text-sm text-muted-foreground line-clamp-2">{loc.description}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground/60 italic">No notes provided</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground">
                    {loc.department && (
                      <span className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md font-mono text-[11px]">
                        <Building2 className="w-3 h-3 text-emerald-400" />
                        Dept: {loc.department.name}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 bg-white/[0.04] border border-white/[0.08] px-2 py-0.5 rounded-md font-mono text-[11px]">
                      <HardDrive className="w-3 h-3 text-emerald-400" />
                      {loc._count.assets} {loc._count.assets === 1 ? "asset" : "assets"} stationed
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(loc)}
                    className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteLoc(loc);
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
              <DialogTitle className="text-foreground">Add Location</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="createLocName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Location Name *
                </Label>
                <Input
                  id="createLocName"
                  placeholder="e.g. Boiler Room 3B, Line 2 Packaging"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="createLocBuilding" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Building
                  </Label>
                  <Input
                    id="createLocBuilding"
                    placeholder="e.g. Plant 1, East Annex"
                    value={createBuilding}
                    onChange={(e) => setCreateBuilding(e.target.value)}
                    disabled={isPending}
                    className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="createLocFloor" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Floor / Level
                  </Label>
                  <Input
                    id="createLocFloor"
                    placeholder="e.g. 2nd Floor, Basement"
                    value={createFloor}
                    onChange={(e) => setCreateFloor(e.target.value)}
                    disabled={isPending}
                    className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {departments.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Department (Optional)</Label>
                  <Select value={createDeptId} onValueChange={(val) => setCreateDeptId(val || "none")}>
                    <SelectTrigger className="w-full bg-background/50 border-white/[0.08]">
                      <SelectValue placeholder="Select department..." />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="none">None / Unassigned</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="createLocDesc" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description / Notes
                </Label>
                <Input
                  id="createLocDesc"
                  placeholder="Access requirements or specific navigation hints"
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
      <Dialog open={!!editLoc} onOpenChange={(open) => !open && setEditLoc(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto bg-popover/95 border-emerald-500/25 backdrop-blur-2xl shadow-2xl rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent pointer-events-none" />
          <form onSubmit={handleUpdate}>
            <DialogHeader>
              <DialogTitle className="text-foreground">Edit Location</DialogTitle>
            </DialogHeader>

            {modalError && (
              <div className="p-3 my-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editLocName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Location Name *
                </Label>
                <Input
                  id="editLocName"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  disabled={isPending}
                  className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="editLocBuilding" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Building
                  </Label>
                  <Input
                    id="editLocBuilding"
                    value={editBuilding}
                    onChange={(e) => setEditBuilding(e.target.value)}
                    disabled={isPending}
                    className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editLocFloor" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Floor / Level
                  </Label>
                  <Input
                    id="editLocFloor"
                    value={editFloor}
                    onChange={(e) => setEditFloor(e.target.value)}
                    disabled={isPending}
                    className="bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                  />
                </div>
              </div>

              {departments.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Department (Optional)</Label>
                  <Select value={editDeptId} onValueChange={(val) => setEditDeptId(val || "none")}>
                    <SelectTrigger className="w-full bg-background/50 border-white/[0.08]">
                      <SelectValue placeholder="Select department..." />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="none">None / Unassigned</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="editLocDesc" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Description / Notes
                </Label>
                <Input
                  id="editLocDesc"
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
                onClick={() => setEditLoc(null)}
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
      <Dialog open={!!deleteLoc} onOpenChange={(open) => !open && setDeleteLoc(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto bg-popover/95 border-destructive/30 backdrop-blur-2xl shadow-2xl rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-destructive/40 to-transparent pointer-events-none" />
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-5 h-5" />
              Delete Location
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
              Are you sure you want to delete <strong className="text-foreground">&ldquo;{deleteLoc?.name}&rdquo;</strong>?
            </p>
            {(deleteLoc?._count.assets || 0) > 0 && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-xs space-y-1">
                <p className="font-semibold">Notice:</p>
                <p>
                  This location currently has {deleteLoc?._count.assets} asset(s) stationed there.
                  Deleting this location will clear the location field on those assets without deleting the assets.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDeleteLoc(null)}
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

