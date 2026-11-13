import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { AssetStatusBadge } from "./AssetStatusBadge";
import { format } from "date-fns";
import { Edit } from "lucide-react";
import { AssetWithRelations } from "./AssetsClient";

interface AssetRegisterTableProps {
  assets: AssetWithRelations[];
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onAssetClick: (asset: AssetWithRelations) => void;
  onEditAsset?: (asset: AssetWithRelations) => void;
  canManage?: boolean;
}

export function AssetRegisterTable({
  assets,
  selectedIds,
  onSelect,
  onSelectAll,
  onAssetClick,
  onEditAsset,
  canManage = true,
}: AssetRegisterTableProps) {
  const allSelected = assets.length > 0 && selectedIds.length === assets.length;

  return (
    <>
      <div className="hidden md:block rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
        <Table className="min-w-[900px]">
          <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
            <TableRow className="hover:bg-transparent border-none">
              <TableHead className="w-12 text-center border-r border-white/[0.06]">
                <Checkbox 
                  checked={allSelected}
                  onCheckedChange={(c) => onSelectAll(!!c)}
                  className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 mx-auto"
                />
              </TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase font-mono">Asset ID</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Asset Name</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Location</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Current Status</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Last Service</TableHead>
              <TableHead className="text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">Next Due</TableHead>
              {canManage && (
                <TableHead className="w-12 text-center text-muted-foreground font-semibold text-[11px] tracking-wider uppercase">
                  Edit
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.length === 0 ? (
              <TableRow className="border-none hover:bg-transparent">
                <TableCell colSpan={canManage ? 8 : 7} className="h-32 text-center text-muted-foreground text-sm">
                  No assets found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              assets.map((asset) => {
                const lastService = asset.maintenanceRecords[0]?.performedAt;
                const nextDue = asset.maintenancePlans[0]?.nextDueDate;
                const isOverdue = nextDue && new Date(nextDue) < new Date();

                return (
                  <TableRow 
                    key={asset.id} 
                    className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors cursor-pointer group"
                    onClick={() => onAssetClick(asset)}
                  >
                    <TableCell className="text-center border-r border-white/[0.06]" onClick={(e) => e.stopPropagation()}>
                      <Checkbox 
                        checked={selectedIds.includes(asset.id)}
                        onCheckedChange={(c) => onSelect(asset.id, !!c)}
                        className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 mx-auto"
                      />
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-emerald-400 group-hover:text-emerald-300">
                      {asset.assetCode}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-foreground/90 group-hover:text-foreground">
                      {asset.name}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {asset.location?.name || "—"}
                    </TableCell>
                    <TableCell>
                      <AssetStatusBadge status={asset.status} />
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {lastService ? format(new Date(lastService), 'MMM dd, yyyy') : '—'}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {nextDue ? (
                        <span className={isOverdue ? "text-rose-400 font-medium" : "text-muted-foreground"}>
                          {format(new Date(nextDue), 'MMM dd, yyyy')}
                          {isOverdue && " (Overdue)"}
                        </span>
                      ) : '—'}
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => onEditAsset?.(asset)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-emerald-400 hover:bg-white/[0.06] transition-colors cursor-pointer"
                          title="Edit Asset"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="flex flex-col gap-3 md:hidden">
        {assets.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-muted-foreground border border-white/[0.08] rounded-xl bg-card/40 backdrop-blur-md text-sm">
            No assets found matching your criteria.
          </div>
        ) : (
          assets.map((asset) => {
            const lastService = asset.maintenanceRecords[0]?.performedAt;
            const nextDue = asset.maintenancePlans[0]?.nextDueDate;
            const isOverdue = nextDue && new Date(nextDue) < new Date();

            return (
              <div 
                key={asset.id} 
                onClick={() => onAssetClick(asset)}
                className="group relative flex flex-col gap-3 p-4 rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md active:scale-[0.99] transition-all hover:border-white/[0.14] cursor-pointer"
              >
                <div className="absolute top-4 right-4 z-10 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => onEditAsset?.(asset)}
                      className="p-1 rounded-md text-muted-foreground hover:text-emerald-400 hover:bg-white/[0.08] transition-colors cursor-pointer"
                      title="Edit Asset"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <Checkbox 
                    checked={selectedIds.includes(asset.id)}
                    onCheckedChange={(c) => onSelect(asset.id, !!c)}
                    className="border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                  />
                </div>
                
                <div className="flex flex-col pr-8">
                  <span className="font-mono text-xs font-semibold text-emerald-400">{asset.assetCode}</span>
                  <span className="font-semibold text-foreground text-sm mt-0.5">{asset.name}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <AssetStatusBadge status={asset.status} />
                  <span className="text-xs text-muted-foreground">
                    {asset.location?.name || "No location"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-1 pt-3 border-t border-white/[0.06]">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Last Service</span>
                    <span className="text-xs font-mono text-foreground/80">
                      {lastService ? format(new Date(lastService), 'MMM dd, yyyy') : '—'}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground">Next Due</span>
                    <span className={isOverdue ? "text-xs font-mono text-rose-400 font-medium" : "text-xs font-mono text-foreground/80"}>
                      {nextDue ? format(new Date(nextDue), 'MMM dd, yyyy') : '—'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}