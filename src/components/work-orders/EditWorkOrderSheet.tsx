"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateWorkOrder } from "@/app/actions/work-orders";
import { Asset, User, WorkOrder } from "@prisma/client";
import { useTransition } from "react";
import { Loader2, Pause, CheckCircle2, Calendar, DollarSign, Clock, Wrench } from "lucide-react";

type WorkOrderWithRelations = WorkOrder & {
  asset: Asset;
  technician: (Pick<User, "id" | "firstName" | "lastName" | "email" | "role"> & Partial<User>) | null;
};

interface EditWorkOrderSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  workOrder: WorkOrderWithRelations | null;
  assets: Asset[];
  technicians: Array<Pick<User, "id" | "firstName" | "lastName"> & Partial<User>>;
  onSuccess?: () => void;
}

const HOLD_REASON_PRESETS = [
  "Awaiting replacement parts",
  "Vendor / contractor delay",
  "Equipment in production run",
  "Pending safety permit",
  "Awaiting shutdown window",
];

export function EditWorkOrderSheet({
  isOpen,
  onOpenChange,
  workOrder,
  assets,
  technicians,
  onSuccess,
}: EditWorkOrderSheetProps) {
  const [isPending, startTransition] = useTransition();

  const [status, setStatus] = useState<string>("OPEN");
  const [priority, setPriority] = useState<string>("MEDIUM");
  const [maintenanceType, setMaintenanceType] = useState<string>("CORRECTIVE");
  const [assetId, setAssetId] = useState<string>("");
  const [technicianId, setTechnicianId] = useState<string>("unassigned");
  const [holdReason, setHoldReason] = useState<string>("");
  const [completionNotes, setCompletionNotes] = useState<string>("");

  useEffect(() => {
    if (workOrder) {
      setStatus(workOrder.status);
      setPriority(workOrder.priority);
      setMaintenanceType(workOrder.maintenanceType);
      setAssetId(workOrder.assetId);
      setTechnicianId(workOrder.technicianId || "unassigned");

      // Extract hold reason if present in notes
      if (workOrder.notes) {
        const holdMatch = workOrder.notes.match(/\[Hold Reason:\s*([^\]]+)\]/i);
        setHoldReason(holdMatch ? holdMatch[1].trim() : "");

        const compMatch = workOrder.notes.match(/\[Completion Notes:\s*([^\]]+)\]/i);
        setCompletionNotes(compMatch ? compMatch[1].trim() : "");
      } else {
        setHoldReason("");
        setCompletionNotes("");
      }
    }
  }, [workOrder]);

  if (!workOrder) return null;

  function handleStatusChange(newStatus: string | null) {
    if (newStatus) {
      setStatus(newStatus);
    }
  }

  function handleTechnicianChange(techId: string | null) {
    if (!techId) return;
    setTechnicianId(techId);
    if (techId !== "unassigned" && status === "OPEN") {
      setStatus("ASSIGNED");
    } else if (techId === "unassigned" && status === "ASSIGNED") {
      setStatus("OPEN");
    }
  }

  function action(formData: FormData) {
    startTransition(async () => {
      await updateWorkOrder(formData);
      onOpenChange(false);
      onSuccess?.();
    });
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const formattedDueDate = workOrder.dueDate ? new Date(workOrder.dueDate).toISOString().split("T")[0] : "";
  const formattedCompletedAt = workOrder.completedAt ? new Date(workOrder.completedAt).toISOString().split("T")[0] : todayStr;
  const initialCost = workOrder.actualCost !== null && workOrder.actualCost !== undefined ? Number(workOrder.actualCost).toFixed(2) : "";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl">
        <div className="p-4 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-semibold text-emerald-400">{workOrder.workOrderNumber}</span>
            </div>
            <DialogTitle className="text-lg sm:text-2xl font-bold text-foreground tracking-tight pr-6">
              Edit Work Order
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
              Modify maintenance instructions, reassess priority, or update execution status.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form action={action} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <input type="hidden" name="workOrderId" value={workOrder.id} />

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 no-scrollbar">
            <div className="space-y-4">
              {/* Task Title */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-title" className="text-xs font-medium text-foreground/90">Task Title *</Label>
                <Input 
                  id="edit-title" 
                  name="title" 
                  defaultValue={workOrder.title}
                  required 
                  placeholder="e.g. Replace air filter on AHU-102" 
                  className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                />
              </div>

              {/* Job Description */}
              <div className="space-y-1.5">
                <Label htmlFor="edit-description" className="text-xs font-medium text-foreground/90">Job Description</Label>
                <Textarea 
                  id="edit-description" 
                  name="description" 
                  defaultValue={workOrder.description || ""}
                  placeholder="Provide detailed steps, safety warnings, and requirements..." 
                  className="min-h-[85px] sm:min-h-[100px] text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
                />
              </div>

              {/* Asset and Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-assetId" className="text-xs font-medium text-foreground/90">Asset *</Label>
                  <Select name="assetId" value={assetId} onValueChange={(val) => val && setAssetId(val)} required>
                    <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select asset" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl max-h-56">
                      {assets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id} label={asset.name} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                          {asset.name} ({asset.assetCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-status" className="text-xs font-medium text-foreground/90">Current Status *</Label>
                  <Select name="status" value={status} onValueChange={handleStatusChange} required>
                    <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="OPEN" className="text-xs focus:bg-emerald-500/10 focus:text-cyan-400">Open</SelectItem>
                      <SelectItem value="ASSIGNED" className="text-xs focus:bg-emerald-500/10 focus:text-blue-400">Assigned</SelectItem>
                      <SelectItem value="IN_PROGRESS" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">In Progress</SelectItem>
                      <SelectItem value="ON_HOLD" className="text-xs focus:bg-emerald-500/10 focus:text-orange-400">On Hold</SelectItem>
                      <SelectItem value="COMPLETED" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Completed</SelectItem>
                      <SelectItem value="CANCELLED" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-500">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Priority and Maintenance Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-priority" className="text-xs font-medium text-foreground/90">Priority *</Label>
                  <Select name="priority" value={priority} onValueChange={(val) => val && setPriority(val)} required>
                    <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="LOW" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">Low</SelectItem>
                      <SelectItem value="MEDIUM" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Medium</SelectItem>
                      <SelectItem value="HIGH" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">High</SelectItem>
                      <SelectItem value="CRITICAL" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-maintenanceType" className="text-xs font-medium text-foreground/90">Maintenance Type *</Label>
                  <Select name="maintenanceType" value={maintenanceType} onValueChange={(val) => val && setMaintenanceType(val)} required>
                    <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="PREVENTIVE" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Preventive</SelectItem>
                      <SelectItem value="CORRECTIVE" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Corrective</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Technician and Due Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-technicianId" className="text-xs font-medium text-foreground/90">Assign Technician</Label>
                  <Select name="technicianId" value={technicianId} onValueChange={handleTechnicianChange}>
                    <SelectTrigger className="w-full h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Leave unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl max-h-56">
                      <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">Leave unassigned</SelectItem>
                      {technicians.map((tech) => (
                        <SelectItem key={tech.id} value={tech.id} label={`${tech.firstName} ${tech.lastName}`} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                          {tech.firstName} {tech.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="edit-dueDate" className="text-xs font-medium text-foreground/90">Due Date</Label>
                  <Input 
                    id="edit-dueDate" 
                    name="dueDate" 
                    type="date" 
                    defaultValue={formattedDueDate}
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" 
                  />
                </div>
              </div>

              {/* Conditional Section: ON_HOLD */}
              {status === "ON_HOLD" && (
                <div className="rounded-xl border border-orange-500/30 bg-orange-500/[0.04] p-3.5 sm:p-4 space-y-3 animate-in fade-in-50 slide-in-from-top-2 duration-200">
                  <div className="flex items-center gap-2 text-orange-400">
                    <Pause className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-semibold tracking-wide uppercase font-mono">Hold Condition Details</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Provide the rationale for putting this work order on hold to keep your team aligned.
                  </p>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground/80">Quick Reasons:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {HOLD_REASON_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setHoldReason(preset)}
                          className="px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-mono transition-colors border border-orange-500/20 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20 hover:border-orange-500/40"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <Label htmlFor="edit-holdReason" className="text-xs font-medium text-foreground/90">
                      Hold Reason / Notes *
                    </Label>
                    <Textarea
                      id="edit-holdReason"
                      name="holdReason"
                      value={holdReason}
                      onChange={(e) => setHoldReason(e.target.value)}
                      required
                      placeholder="e.g. Waiting for motor parts shipment from manufacturer; expected Friday."
                      className="min-h-[70px] text-xs sm:text-sm bg-card/40 border-orange-500/20 backdrop-blur-sm focus-visible:ring-orange-500/40 focus-visible:border-orange-500/50 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Conditional Section: COMPLETED */}
              {status === "COMPLETED" && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.04] p-3.5 sm:p-4 space-y-3.5 animate-in fade-in-50 slide-in-from-top-2 duration-200">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-semibold tracking-wide uppercase font-mono">Completion & Sign-off Details</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    Record closure date, labor, cost, and maintenance actions performed.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-completedAt" className="text-xs font-medium text-foreground/90 flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-emerald-400" />
                        Completion Date
                      </Label>
                      <Input
                        id="edit-completedAt"
                        name="completedAt"
                        type="date"
                        defaultValue={formattedCompletedAt}
                        className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="edit-actualCost" className="text-xs font-medium text-foreground/90 flex items-center gap-1">
                        <DollarSign className="h-3 w-3 text-emerald-400" />
                        Actual Cost ($)
                      </Label>
                      <Input
                        id="edit-actualCost"
                        name="actualCost"
                        type="number"
                        step="0.01"
                        min="0"
                        defaultValue={initialCost}
                        placeholder="0.00"
                        className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="edit-laborHours" className="text-xs font-medium text-foreground/90 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-emerald-400" />
                        Labor Hours
                      </Label>
                      <Input
                        id="edit-laborHours"
                        name="laborHours"
                        type="number"
                        step="0.25"
                        min="0"
                        placeholder="e.g. 2.5"
                        className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="edit-completionNotes" className="text-xs font-medium text-foreground/90 flex items-center gap-1">
                      <Wrench className="h-3 w-3 text-emerald-400" />
                      Resolution / Completion Notes
                    </Label>
                    <Textarea
                      id="edit-completionNotes"
                      name="completionNotes"
                      value={completionNotes}
                      onChange={(e) => setCompletionNotes(e.target.value)}
                      placeholder="Detail repairs executed, components replaced, and any post-work verification test results..."
                      className="min-h-[75px] text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Responsive Sticky Footer */}
          <div className="shrink-0 p-3.5 sm:p-5 bg-card/80 backdrop-blur-md border-t border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 z-10">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => onOpenChange(false)} 
              className="w-full sm:w-auto h-9 text-xs hover:bg-white/[0.08] hover:text-foreground order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isPending} 
              className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white min-w-[140px] shadow-md shadow-emerald-950/40 border border-emerald-400/20 order-1 sm:order-2"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
