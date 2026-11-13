"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AssetStatusBadge } from "./AssetStatusBadge";
import { format } from "date-fns";
import { Wrench, Info, MapPin, Building, Edit } from "lucide-react";
import Link from "next/link";
import { AssetWithRelations } from "./AssetsClient";
import { AssetDocuments } from "./AssetDocuments";

interface AssetDetailSheetProps {
  asset: AssetWithRelations | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (asset: AssetWithRelations) => void;
  canManage?: boolean;
}

export function AssetDetailSheet({
  asset,
  isOpen,
  onOpenChange,
  onEdit,
  canManage = true,
}: AssetDetailSheetProps) {
  if (!asset) return null;

  const lastService = asset.maintenanceRecords[0]?.performedAt;
  const nextDue = asset.maintenancePlans[0]?.nextDueDate;
  const isOverdue = nextDue && new Date(nextDue) < new Date();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-xl max-h-[90dvh] p-0 flex flex-col overflow-hidden border border-emerald-500/25 bg-popover/95 backdrop-blur-2xl shadow-2xl rounded-2xl">
        <div className="p-5 sm:p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <DialogHeader>
            <div className="flex justify-between items-start gap-4 pr-6">
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  {asset.name}
                </DialogTitle>
                <DialogDescription className="text-emerald-400 font-mono text-xs sm:text-sm mt-1">
                  {asset.assetCode}
                </DialogDescription>
              </div>
              <AssetStatusBadge status={asset.status} />
            </div>
          </DialogHeader>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 no-scrollbar">
          {/* Information Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase font-mono flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-emerald-400" /> Equipment Details
            </h3>

            <div className="rounded-xl border border-white/[0.08] bg-card/50 backdrop-blur-md p-4 space-y-3">
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Manufacturer</span>
                <span className="text-xs text-foreground col-span-2 font-medium">
                  {asset.manufacturer || "—"}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Model</span>
                <span className="text-xs text-foreground col-span-2 font-medium">
                  {asset.model || "—"}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Serial No.</span>
                <span className="text-xs text-foreground col-span-2 font-medium font-mono">
                  {asset.serialNumber || "—"}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Category</span>
                <span className="text-xs text-foreground col-span-2 font-medium">
                  {asset.category?.name || "—"}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Location</span>
                <span className="text-xs text-foreground col-span-2 font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  {asset.location?.name || "—"}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-xs text-muted-foreground">Department</span>
                <span className="text-xs text-foreground col-span-2 font-medium flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-emerald-400" />
                  {asset.department?.name || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Maintenance Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase font-mono flex items-center gap-2">
              <Wrench className="w-3.5 h-3.5 text-emerald-400" /> Maintenance Schedule
            </h3>

            <div className="rounded-xl border border-white/[0.08] bg-card/50 backdrop-blur-md p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground">Last Service</span>
                  <span className="text-xs font-mono text-foreground font-medium mt-0.5">
                    {lastService ? format(new Date(lastService), "MMM dd, yyyy") : "—"}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs text-muted-foreground">Next Due</span>
                  <span
                    className={`text-xs font-mono font-medium mt-0.5 ${
                      isOverdue ? "text-rose-400 font-semibold" : "text-foreground"
                    }`}
                  >
                    {nextDue ? format(new Date(nextDue), "MMM dd, yyyy") : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <AssetDocuments assetId={asset.id} />
        </div>

        <div className="shrink-0 p-3.5 sm:p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 z-10">
          {canManage && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (onEdit && asset) {
                  onEdit(asset);
                }
              }}
              className="w-full sm:w-auto h-9 text-xs border-white/[0.08] bg-card/60 hover:bg-white/[0.08] text-foreground/80 backdrop-blur-sm cursor-pointer"
            >
              <Edit className="mr-1.5 h-3.5 w-3.5" />
              Edit Asset
            </Button>
          )}
          <Button className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20 p-0">
            <Link
              href="/work-orders"
              onClick={() => onOpenChange(false)}
              className="flex h-full w-full items-center justify-center px-4"
            >
              <Wrench className="mr-1.5 h-3.5 w-3.5" />
              Create Work Order
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
