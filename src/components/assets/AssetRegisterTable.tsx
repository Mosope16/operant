import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { AssetStatusBadge } from "./AssetStatusBadge";
import { format } from "date-fns";
import { Asset, Location, MaintenanceRecord, MaintenancePlan } from "@prisma/client";
import { AssetWithRelations } from "./AssetsClient";

interface AssetRegisterTableProps {
  assets: AssetWithRelations[];
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onAssetClick: (asset: AssetWithRelations) => void;
}

export function AssetRegisterTable({ assets, selectedIds, onSelect, onSelectAll, onAssetClick }: AssetRegisterTableProps) {
  const allSelected = assets.length > 0 && selectedIds.length === assets.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < assets.length;

  return (
    <>
      <div className="hidden md:block rounded-md border border-border bg-background overflow-x-auto">
        <Table className="min-w-[900px]">
        <TableHeader className="bg-background/50 border-b border-border">
          <TableRow className="hover:bg-transparent border-none">
            <TableHead className="w-12 text-center border-r border-border/50">
              <Checkbox 
                checked={allSelected}
                onCheckedChange={(c) => onSelectAll(!!c)}
                className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 mx-auto"
              />
            </TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Asset ID</TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Asset Name</TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Location</TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Current Status</TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Last Service</TableHead>
            <TableHead className="text-muted-foreground font-semibold text-xs tracking-wider uppercase">Next Due</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.length === 0 ? (
            <TableRow className="border-border hover:bg-muted/50 transition-colors">
              <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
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
                  className="border-border hover:bg-muted/50 transition-colors cursor-pointer group"
                  onClick={() => onAssetClick(asset)}
                >
                  <TableCell className="text-center border-r border-border/50" onClick={(e) => e.stopPropagation()}>
                    <Checkbox 
                      checked={selectedIds.includes(asset.id)}
                      onCheckedChange={(c) => onSelect(asset.id, !!c)}
                      className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 mx-auto"
                    />
                  </TableCell>
                  <TableCell className="font-medium text-foreground/80 group-hover:text-foreground">
                    {asset.assetCode}
                  </TableCell>
                  <TableCell className="text-foreground/80">
                    {asset.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {asset.location?.name || "—"}
                  </TableCell>
                  <TableCell>
                    <AssetStatusBadge status={asset.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {lastService ? format(new Date(lastService), 'MMM dd, yyyy') : '—'}
                  </TableCell>
                  <TableCell>
                    {nextDue ? (
                      <span className={isOverdue ? "text-rose-500 font-medium" : "text-muted-foreground"}>
                        {format(new Date(nextDue), 'MMM dd, yyyy')}
                        {isOverdue && " (Overdue)"}
                      </span>
                    ) : '—'}
                  </TableCell>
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
          <div className="h-32 flex items-center justify-center text-muted-foreground border border-border rounded-md bg-background">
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
                className="flex flex-col gap-3 p-4 border border-border rounded-lg bg-background active:scale-[0.98] transition-transform cursor-pointer group relative"
              >
                <div className="absolute top-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
                  <Checkbox 
                    checked={selectedIds.includes(asset.id)}
                    onCheckedChange={(c) => onSelect(asset.id, !!c)}
                    className="border-slate-600 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                  />
                </div>
                
                <div className="flex flex-col pr-8">
                  <span className="font-medium text-emerald-500 text-sm">{asset.assetCode}</span>
                  <span className="font-semibold text-foreground mt-0.5">{asset.name}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <AssetStatusBadge status={asset.status} />
                  <span className="text-xs text-muted-foreground">
                    {asset.location?.name || "No location"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-border/50">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Last Service</span>
                    <span className="text-xs text-foreground/80">
                      {lastService ? format(new Date(lastService), 'MMM dd, yyyy') : '—'}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Next Due</span>
                    <span className={isOverdue ? "text-xs text-rose-500 font-medium" : "text-xs text-foreground/80"}>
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
