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
  const isDesktop = useMediaQuery("(min-width: 768px)");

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
        className="sm:max-w-xl bg-[#0a0f12] border-slate-800 p-0 flex flex-col data-[side=bottom]:max-h-[90vh] data-[side=bottom]:rounded-t-2xl"
      >
        <div className="p-6 relative border-b border-slate-800/50 shrink-0">
          <div className="absolute top-0 left-0 w-full h-full bg-emerald-500/5 blur-3xl pointer-events-none"></div>
          <SheetHeader>
            <SheetTitle className="text-2xl font-bold text-white tracking-tight">Register Asset</SheetTitle>
            <SheetDescription className="text-slate-400">
              Add a new machine, tool, or equipment to your registry.
            </SheetDescription>
          </SheetHeader>
        </div>

        <form action={action} className="flex-1 overflow-y-auto p-6 space-y-8">
          {error && (
            <div className="p-3 text-sm text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-md">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Basic Information</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="name" className="text-slate-300 font-semibold">Asset Name *</Label>
                  <Input id="name" name="name" required placeholder="e.g. Studio Audio Console" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="assetCode" className="text-slate-300 font-semibold">Asset Code</Label>
                  <Input id="assetCode" name="assetCode" placeholder="Auto-generated if empty" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500 placeholder:text-slate-600" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="categoryId" className="text-slate-300 font-semibold">Category *</Label>
                  <Select name="categoryId" required>
                    <SelectTrigger className="bg-[#11171d] border-slate-800 focus:ring-emerald-500">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11171d] border-slate-800">
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id} label={c.name} className="focus:bg-emerald-500/10 focus:text-emerald-500">{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="status" className="text-slate-300 font-semibold">Status *</Label>
                  <Select name="status" defaultValue="OPERATIONAL" required>
                    <SelectTrigger className="bg-[#11171d] border-slate-800 focus:ring-emerald-500">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11171d] border-slate-800">
                      <SelectItem value="OPERATIONAL" className="focus:bg-emerald-500/10 focus:text-emerald-500">Operational</SelectItem>
                      <SelectItem value="UNDER_MAINTENANCE" className="focus:bg-emerald-500/10 focus:text-emerald-500">Under Maintenance</SelectItem>
                      <SelectItem value="FAULTY" className="focus:bg-emerald-500/10 focus:text-emerald-500">Faulty</SelectItem>
                      <SelectItem value="CRITICAL" className="focus:bg-emerald-500/10 focus:text-emerald-500">Critical</SelectItem>
                      <SelectItem value="RETIRED" className="focus:bg-emerald-500/10 focus:text-emerald-500">Retired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="description" className="text-slate-300 font-semibold">Description</Label>
                <Textarea id="description" name="description" placeholder="Brief details about this asset..." className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500 resize-none min-h-[80px]" />
              </div>
            </div>

            {/* Organization */}
            <div className="space-y-4 pt-4 border-t border-slate-800/50">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Organization</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="departmentId" className="text-slate-300 font-semibold">Department</Label>
                  <Select name="departmentId">
                    <SelectTrigger className="bg-[#11171d] border-slate-800 focus:ring-emerald-500">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11171d] border-slate-800">
                      <SelectItem value="unassigned" className="text-slate-500 italic focus:bg-emerald-500/10 focus:text-emerald-500">None</SelectItem>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id} label={d.name} className="focus:bg-emerald-500/10 focus:text-emerald-500">{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="locationId" className="text-slate-300 font-semibold">Location</Label>
                  <Select name="locationId">
                    <SelectTrigger className="bg-[#11171d] border-slate-800 focus:ring-emerald-500">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11171d] border-slate-800">
                      <SelectItem value="unassigned" className="text-slate-500 italic focus:bg-emerald-500/10 focus:text-emerald-500">None</SelectItem>
                      {locations.map((l) => (
                        <SelectItem key={l.id} value={l.id} label={l.name} className="focus:bg-emerald-500/10 focus:text-emerald-500">{l.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Equipment Information */}
            <div className="space-y-4 pt-4 border-t border-slate-800/50">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Equipment Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="manufacturer" className="text-slate-300 font-semibold">Manufacturer</Label>
                  <Input id="manufacturer" name="manufacturer" placeholder="e.g. Sony" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="model" className="text-slate-300 font-semibold">Model</Label>
                  <Input id="model" name="model" placeholder="e.g. HXR-NX5U" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500" />
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="serialNumber" className="text-slate-300 font-semibold">Serial Number</Label>
                <Input id="serialNumber" name="serialNumber" placeholder="e.g. SN-998877" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500" />
              </div>
            </div>

            {/* Lifecycle */}
            <div className="space-y-4 pt-4 border-t border-slate-800/50">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Lifecycle</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="purchaseDate" className="text-slate-300 font-semibold">Purchase Date</Label>
                  <Input id="purchaseDate" name="purchaseDate" type="date" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500 [color-scheme:dark]" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="purchaseCost" className="text-slate-300 font-semibold">Purchase Cost ($)</Label>
                  <Input id="purchaseCost" name="purchaseCost" type="number" step="0.01" placeholder="0.00" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="installationDate" className="text-slate-300 font-semibold">Installation Date</Label>
                  <Input id="installationDate" name="installationDate" type="date" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500 [color-scheme:dark]" />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="warrantyExpiry" className="text-slate-300 font-semibold">Warranty Expiry</Label>
                  <Input id="warrantyExpiry" name="warrantyExpiry" type="date" className="bg-[#11171d] border-slate-800 focus-visible:ring-emerald-500 [color-scheme:dark]" />
                </div>
              </div>
            </div>

          </div>

          <div className="shrink-0 p-6 bg-[#0a0f12] border-t border-slate-800 flex justify-end gap-3 z-10 sticky bottom-0 -mx-6 -mb-6 mt-6">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="hover:bg-slate-800 hover:text-white">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[120px]">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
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
