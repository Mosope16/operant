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
      <DialogContent className="sm:max-w-[620px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <RequestStatusBadge status={request.status} />
            <RequestPriorityBadge priority={request.priority} />
          </div>
          <DialogTitle className="text-xl font-bold">{request.title}</DialogTitle>
          <DialogDescription>
            Reported by {request.requester?.firstName || "User"} {request.requester?.lastName || ""} ({request.requester?.email}) on{" "}
            {new Date(request.createdAt).toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <div className="bg-muted/40 p-4 rounded-lg space-y-2.5 text-sm border">
          <div>
            <span className="font-semibold text-foreground">Equipment: </span>
            {request.asset ? `${request.asset.name} (${request.asset.assetCode})` : "General / Facility"}
          </div>
          {request.location && (
            <div>
              <span className="font-semibold text-foreground">Reported Location: </span>
              {request.location}
            </div>
          )}
          <div>
            <span className="font-semibold text-foreground">Problem: </span>
            <p className="mt-1 text-muted-foreground whitespace-pre-wrap">{request.problem}</p>
          </div>
          {request.description && (
            <div>
              <span className="font-semibold text-foreground">Additional Details: </span>
              <p className="mt-1 text-muted-foreground whitespace-pre-wrap">{request.description}</p>
            </div>
          )}
          {isAlreadyConverted && request.workOrder && (
            <div className="mt-3 p-3 rounded-md bg-purple-500/10 border border-purple-500/20 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">LINKED WORK ORDER</p>
                <p className="text-sm font-bold text-foreground">{request.workOrder.workOrderNumber}</p>
              </div>
              <Link
                href={`/work-orders/${request.workOrder.id}`}
                className={cn(
                  buttonVariants({ size: "sm", variant: "outline" }),
                  "border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300"
                )}
              >
                View Work Order <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {canManage && !isAlreadyConverted && (
          <form onSubmit={handleConvert} className="space-y-4 pt-2">
            <div className="border-t pt-4">
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-foreground">
                <Wrench className="h-4 w-4 text-emerald-500" />
                Convert into Maintenance Work Order
              </h4>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="assetId">Target Equipment *</Label>
                    <Select name="assetId" defaultValue={request.assetId || ""}>
                      <SelectTrigger id="assetId" disabled={isSubmitting}>
                        <SelectValue placeholder="Select target asset" />
                      </SelectTrigger>
                      <SelectContent>
                        {assets.map((asset) => (
                          <SelectItem key={asset.id} value={asset.id}>
                            {asset.name} ({asset.assetCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="technicianId">Assign Technician</Label>
                    <Select name="technicianId" defaultValue="unassigned">
                      <SelectTrigger id="technicianId" disabled={isSubmitting}>
                        <SelectValue placeholder="Select technician" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned (Open Backlog)</SelectItem>
                        {technicians.map((tech) => (
                          <SelectItem key={tech.id} value={tech.id}>
                            {tech.firstName || ""} {tech.lastName || ""} ({tech.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="priority">Work Order Priority</Label>
                    <Select name="priority" defaultValue={request.priority || "MEDIUM"}>
                      <SelectTrigger id="priority" disabled={isSubmitting}>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="CRITICAL">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dueDate">Target Completion Date</Label>
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      disabled={isSubmitting}
                      defaultValue={defaultDueDate}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="title">Work Order Title</Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={request.title}
                    required
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Work Order Instructions</Label>
                  <Textarea
                    id="description"
                    name="description"
                    defaultValue={request.problem}
                    rows={2}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
              <div className="flex gap-2 mr-auto">
                {request.status === "SUBMITTED" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("UNDER_REVIEW")}
                    className="text-blue-600 hover:text-blue-700"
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
                  className="text-rose-600 hover:text-rose-700"
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Close
              </Button>
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Approve & Create Work Order
              </Button>
            </DialogFooter>
          </form>
        )}

        {(!canManage || isAlreadyConverted) && (
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
