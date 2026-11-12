import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createAsset } from "@/app/actions/assets";
import { AssetCategory, Department, Location } from "@prisma/client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";

interface RegisterAssetSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categories: AssetCategory[];
  locations: Location[];
  departments: Department[];
}

export function RegisterAssetSheet({ isOpen, onOpenChange, categories, locations, departments }: RegisterAssetSheetProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isDesktopQuery = useMediaQuery("(min-width: 768px)");
  const isDesktop = isDesktopQuery ?? true;

  function action(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createAsset(formData);
        onOpenChange(false);
      } catch (err: any) {
        setError(err.message || "Failed to create asset");
      }
    });
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        side={isDesktop ? "right" : "bottom"} 
        className="sm:max-w-xl bg-popover/95 border-l border-emerald-500/20 backdrop-blur-xl p-0 flex flex-col shadow-2xl data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <div className="p-6 relative border-b border-white/[0.08] shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none" />
          <SheetHeader>
            <SheetTitle className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">Register Asset</SheetTitle>
            <SheetDescription className="text-xs sm:text-sm text-muted-foreground">
              Add a new machine, tool, or equipment to your registry.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form action={action} className="flex-1 overflow-y-auto p-6 space-y-8">
          {error && (
            <div className="p-3 text-xs sm:text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">Basic Information</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-xs font-medium text-foreground/90">Asset Name *</Label>
                  <Input id="name" name="name" required placeholder="e.g. Studio Audio Console" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assetCode" className="text-xs font-medium text-foreground/90">Asset Code</Label>
                  <Input id="assetCode" name="assetCode" placeholder="Auto-generated if empty" className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="categoryId" className="text-xs font-medium text-foreground/90">Category *</Label>
                  <Select name="categoryId" required>
                    <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id} label={c.name} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status" className="text-xs font-medium text-foreground/90">Status *</Label>
                  <Select name="status" defaultValue="OPERATIONAL" required>
                    <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="OPERATIONAL" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Operational</SelectItem>
                      <SelectItem value="UNDER_MAINTENANCE" className="text-xs focus:bg-emerald-500/10 focus:text-cyan-400">Under Maintenance</SelectItem>
                      <SelectItem value="FAULTY" className="text-xs focus:bg-emerald-500/10 focus:text-amber-400">Faulty</SelectItem>
                      <SelectItem value="CRITICAL" className="text-xs focus:bg-emerald-500/10 focus:text-rose-400">Critical</SelectItem>
                      <SelectItem value="RETIRED" className="text-xs focus:bg-emerald-500/10 focus:text-zinc-400">Retired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-xs font-medium text-foreground/90">Description</Label>
                <Textarea id="description" name="description" placeholder="Brief details about this asset..." className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none min-h-[80px]" />
              </div>
            </div>

            {/* Organization */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">Organization</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="departmentId" className="text-xs font-medium text-foreground/90">Department</Label>
                  <Select name="departmentId">
                    <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">None</SelectItem>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id} label={d.name} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="locationId" className="text-xs font-medium text-foreground/90">Location</Label>
                  <Select name="locationId">
                    <SelectTrigger className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">None</SelectItem>
                      {locations.map((l) => (
                        <SelectItem key={l.id} value={l.id} label={l.name} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">{l.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Equipment Information */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">Equipment Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="manufacturer" className="text-xs font-medium text-foreground/90">Manufacturer</Label>
                  <Input id="manufacturer" name="manufacturer" placeholder="e.g. Sony" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model" className="text-xs font-medium text-foreground/90">Model</Label>
                  <Input id="model" name="model" placeholder="e.g. HXR-NX5U" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="serialNumber" className="text-xs font-medium text-foreground/90">Serial Number</Label>
                <Input id="serialNumber" name="serialNumber" placeholder="e.g. SN-998877" className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
              </div>
            </div>

            {/* Lifecycle */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase font-mono tracking-wider">Lifecycle</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="purchaseDate" className="text-xs font-medium text-foreground/90">Purchase Date</Label>
                  <Input id="purchaseDate" name="purchaseDate" type="date" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purchaseCost" className="text-xs font-medium text-foreground/90">Purchase Cost ($)</Label>
                  <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" placeholder="0.00" className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="installationDate" className="text-xs font-medium text-foreground/90">Installation Date</Label>
                  <Input id="installationDate" name="installationDate" type="date" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="warrantyExpiry" className="text-xs font-medium text-foreground/90">Warranty Expiry</Label>
                  <Input id="warrantyExpiry" name="warrantyExpiry" type="date" className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50" />
                </div>
              </div>
            </div>

          </div>

          <div className="shrink-0 p-5 bg-card/60 backdrop-blur-md border-t border-white/[0.08] flex justify-end gap-2.5 z-10 sticky bottom-0 -mx-6 -mb-6 mt-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-9 text-xs hover:bg-white/[0.08] hover:text-foreground">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white min-w-[120px] shadow-md shadow-emerald-950/40 border border-emerald-400/20">
              {isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Register Asset"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}