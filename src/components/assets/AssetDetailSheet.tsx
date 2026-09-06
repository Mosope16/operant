import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { AssetStatusBadge } from "./AssetStatusBadge";
import { Asset, Location, Department, AssetCategory, MaintenanceRecord, MaintenancePlan } from "@prisma/client";
import { format } from "date-fns";
import { Wrench, Calendar, Info, MapPin, Building, FileText, Download } from "lucide-react";
import Link from "next/link";
import { AssetWithRelations } from "./AssetsClient";
import { AssetDocuments } from "./AssetDocuments";

interface AssetDetailSheetProps {
  asset: AssetWithRelations | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssetDetailSheet({ asset, isOpen, onOpenChange }: AssetDetailSheetProps) {
  if (!asset) return null;

  const lastService = asset.maintenanceRecords[0]?.performedAt;
  const nextDue = asset.maintenancePlans[0]?.nextDueDate;
  const isOverdue = nextDue && new Date(nextDue) < new Date();

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-[480px] bg-[#0a0f12] border-l border-slate-800 p-0 flex flex-col" side="right">
        <div className="p-6 relative border-b border-slate-800/50 shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
          <SheetHeader>
            <div className="flex justify-between items-start">
              <div>
                <SheetTitle className="text-2xl font-bold text-white tracking-tight">{asset.name}</SheetTitle>
                <div className="text-slate-400 font-mono text-sm mt-1">{asset.assetCode}</div>
              </div>
              <AssetStatusBadge status={asset.status} />
            </div>
          </SheetHeader>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Information Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase flex items-center gap-2">
              <Info className="w-4 h-4" /> Information
            </h3>
            
            <div className="bg-[#11171d] rounded-lg border border-slate-800 p-4 space-y-3">
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Manufacturer</span>
                <span className="text-sm text-white col-span-2 font-medium">{asset.manufacturer || '—'}</span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Model</span>
                <span className="text-sm text-white col-span-2 font-medium">{asset.model || '—'}</span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Serial No.</span>
                <span className="text-sm text-white col-span-2 font-medium font-mono">{asset.serialNumber || '—'}</span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Category</span>
                <span className="text-sm text-white col-span-2 font-medium">{asset.category?.name || '—'}</span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Location</span>
                <span className="text-sm text-white col-span-2 font-medium flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {asset.location?.name || '—'}
                </span>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-3 gap-1 sm:gap-0">
                <span className="text-sm text-slate-400">Department</span>
                <span className="text-sm text-white col-span-2 font-medium flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-slate-500" />
                  {asset.department?.name || '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Maintenance Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase flex items-center gap-2">
              <Wrench className="w-4 h-4" /> Maintenance
            </h3>
            
            <div className="bg-[#11171d] rounded-lg border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-sm text-slate-400">Last Service</span>
                  <span className="text-sm text-white font-medium mt-0.5">
                    {lastService ? format(new Date(lastService), 'MMM dd, yyyy') : '—'}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-sm text-slate-400">Next Due</span>
                  <span className={`text-sm font-medium mt-0.5 ${isOverdue ? 'text-rose-500' : 'text-white'}`}>
                    {nextDue ? format(new Date(nextDue), 'MMM dd, yyyy') : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Documents Section */}
          <AssetDocuments assetId={asset.id} />

        </div>

        <div className="shrink-0 p-6 bg-[#0a0f12] border-t border-slate-800 flex justify-end gap-3 z-10">
          <Button variant="outline" className="border-slate-700 hover:bg-slate-800 text-slate-300">
            Edit Asset
          </Button>
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white p-0 h-10">
            <Link href="/work-orders" onClick={() => onOpenChange(false)} className="flex h-full w-full items-center justify-center px-4 py-2">
              Create Work Order
            </Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
