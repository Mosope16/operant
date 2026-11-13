"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wrench, Loader2, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { convertRequestToWorkOrderAction, updateRequestStatusAction } from "@/app/actions/requests";
import { RequestStatus } from "@prisma/client";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RequestStatusBadge, RequestPriorityBadge } from "./RequestStatusBadge";

interface ConvertRequestModalProps {
  request: any | null;
  isOpen: boolean;
  onClose: () => void;
  assets: Array<{ id: string; name: string; assetCode: string }>;
  technicians: Array<{ id: string; firstName: string | null; lastName: string | null; email: string }>;
  canManage: boolean;
}

export function ConvertRequestModal({
  request,
  isOpen,
  onClose,
  assets,
  technicians,
  canManage,
}: ConvertRequestModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [defaultDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  });

  if (!request) return null;

  async function handleConvert(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("requestId", request.id);

    try {
      const res = await convertRequestToWorkOrderAction(formData);
      if (res.success) {
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || "Failed to convert request to work order.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(status: RequestStatus) {
    setIsSubmitting(true);
    setError(null);
    try {
      await updateRequestStatusAction(request.id, status);
      onClose();
    } catch (err: any) {
      setError(err?.message || `Failed to update status to ${status}.`);
    } finally {
      setIsSubmitting(false);
    }
  }

  const isAlreadyConverted = request.status === "CONVERTED_TO_WORK_ORDER" || !!request.workOrder;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[620px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1.5">
            <RequestStatusBadge status={request.status} />
            <RequestPriorityBadge priority={request.priority} />
          </div>
          <DialogTitle className="text-xl font-bold tracking-tight text-foreground">{request.title}</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Reported by {request.requester?.firstName || "User"} {request.requester?.lastName || ""} ({request.requester?.email}) on{" "}
            {new Date(request.createdAt).toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
            {error}
          </div>
        )}

        <div className="rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md p-4 space-y-2.5 text-xs">
          <div>
            <span className="font-semibold text-foreground">Equipment: </span>
            <span className="text-muted-foreground">{request.asset ? `${request.asset.name} (${request.asset.assetCode})` : "General / Facility"}</span>
          </div>
          {request.location && (
            <div>
              <span className="font-semibold text-foreground">Reported Location: </span>
              <span className="text-muted-foreground">{request.location}</span>
            </div>
          )}
          <div>
            <span className="font-semibold text-foreground">Problem: </span>
            <p className="mt-1 text-muted-foreground whitespace-pre-wrap leading-relaxed">{request.problem}</p>
          </div>
          {request.description && (
            <div>
              <span className="font-semibold text-foreground">Additional Details: </span>
              <p className="mt-1 text-muted-foreground whitespace-pre-wrap leading-relaxed">{request.description}</p>
            </div>
          )}
          {isAlreadyConverted && request.workOrder && (
            <div className="mt-3 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono font-semibold text-cyan-400 uppercase tracking-wider">LINKED WORK ORDER</p>
                <p className="text-xs sm:text-sm font-bold font-mono text-foreground mt-0.5">{request.workOrder.workOrderNumber}</p>
              </div>
              <Link
                href={`/work-orders/${request.workOrder.id}`}
                className={cn(
                  buttonVariants({ size: "sm", variant: "outline" }),
                  "h-8 text-xs font-mono border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                )}
              >
                View Work Order <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </div>
          )}
        </div>

        {canManage && !isAlreadyConverted && (
          <form onSubmit={handleConvert} className="space-y-4 pt-2">
            <div className="border-t border-white/[0.06] pt-4">
              <h4 className="text-xs font-mono font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5 text-emerald-400">
                <Wrench className="h-3.5 w-3.5" />
                Convert into Maintenance Work Order
              </h4>

              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="assetId" className="text-xs font-medium text-foreground/90">Target Equipment *</Label>
                    <Select name="assetId" defaultValue={request.assetId || ""}>
                      <SelectTrigger id="assetId" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                        <SelectValue placeholder="Select target asset" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                        {assets.map((asset) => (
                          <SelectItem key={asset.id} value={asset.id} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                            {asset.name} ({asset.assetCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="technicianId" className="text-xs font-medium text-foreground/90">Assign Technician</Label>
                    <Select name="technicianId" defaultValue="unassigned">
                      <SelectTrigger id="technicianId" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                        <SelectValue placeholder="Select technician" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                        <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">Unassigned (Open Backlog)</SelectItem>
                        {technicians.map((tech) => (
                          <SelectItem key={tech.id} value={tech.id} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                            {tech.firstName || ""} {tech.lastName || ""} ({tech.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="priority" className="text-xs font-medium text-foreground/90">Work Order Priority</Label>
                    <Select name="priority" defaultValue={request.priority || "MEDIUM"}>
                      <SelectTrigger id="priority" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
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
                    <Label htmlFor="dueDate" className="text-xs font-medium text-foreground/90">Target Completion Date</Label>
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      disabled={isSubmitting}
                      defaultValue={defaultDueDate}
                      className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-xs font-medium text-foreground/90">Work Order Title</Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={request.title}
                    required
                    disabled={isSubmitting}
                    className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-xs font-medium text-foreground/90">Work Order Instructions</Label>
                  <Textarea
                    id="description"
                    name="description"
                    defaultValue={request.problem}
                    rows={2}
                    disabled={isSubmitting}
                    className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-white/[0.06]">
              <div className="flex flex-wrap gap-2 mr-auto w-full sm:w-auto">
                {request.status === "SUBMITTED" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("UNDER_REVIEW")}
                    className="flex-1 sm:flex-none h-8 text-xs border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                  >
                    Mark In Review
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => handleStatusChange("REJECTED")}
                  className="flex-1 sm:flex-none h-8 text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                >
                  <XCircle className="h-3.5 w-3.5 mr-1" />
                  Reject
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto h-8 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
              >
                Close
              </Button>
              <Button
                type="submit"
                className="w-full sm:w-auto h-8 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Approve & Create Work Order
              </Button>
            </DialogFooter>
          </form>
        )}

        {(!canManage || isAlreadyConverted) && (
          <DialogFooter className="pt-3 border-t border-white/[0.06]">
            <Button variant="outline" onClick={onClose} className="h-8 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}