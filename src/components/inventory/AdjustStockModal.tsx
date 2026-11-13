"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowDownCircle, ArrowUpCircle, RefreshCw } from "lucide-react";
import { adjustStockAction } from "@/app/actions/inventory";
import { TransactionType } from "@prisma/client";

interface AdjustStockModalProps {
  item: any | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AdjustStockModal({ item, isOpen, onClose }: AdjustStockModalProps) {
  const [operationType, setOperationType] = useState<"ADD" | "DEDUCT" | "ADJUST">("ADD");
  const [amount, setAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!item) return null;

  const currentQuantity = Number(item.quantity) || 0;
  const numericAmount = parseFloat(amount) || 0;

  let calculatedChange = 0;
  let projectedTotal = currentQuantity;

  if (operationType === "ADD") {
    calculatedChange = Math.abs(numericAmount);
    projectedTotal = currentQuantity + calculatedChange;
  } else if (operationType === "DEDUCT") {
    calculatedChange = -Math.abs(numericAmount);
    projectedTotal = currentQuantity - Math.abs(numericAmount);
  } else if (operationType === "ADJUST") {
    calculatedChange = numericAmount - currentQuantity;
    projectedTotal = numericAmount;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (calculatedChange === 0) {
      setError("Please enter a valid non-zero adjustment amount.");
      setIsSubmitting(false);
      return;
    }

    if (projectedTotal < 0) {
      setError(`Cannot reduce stock below 0. Current stock is ${currentQuantity}.`);
      setIsSubmitting(false);
      return;
    }

    let transactionType: TransactionType = "PART_ADDED";
    if (operationType === "DEDUCT") transactionType = "PART_REMOVED";
    if (operationType === "ADJUST") transactionType = "PART_ADJUSTED";

    const formData = new FormData(e.currentTarget);
    formData.append("inventoryItemId", item.id);
    formData.append("quantityChange", calculatedChange.toString());
    formData.append("transactionType", transactionType);

    try {
      await adjustStockAction(formData);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to adjust stock.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[480px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight">
            Adjust Stock Level
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            {item.name} &bull; <span className="font-mono text-emerald-400">{item.partNumber}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              {error}
            </div>
          )}

          <div className="p-3.5 rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">Current In Stock</p>
              <p className="text-2xl font-bold font-mono text-foreground">{currentQuantity}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider font-semibold">Projected Stock</p>
              <p
                className={`text-2xl font-bold font-mono ${
                  projectedTotal < 0
                    ? "text-rose-400"
                    : projectedTotal <= item.minimumQuantity
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}
              >
                {isNaN(projectedTotal) ? currentQuantity : projectedTotal}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground/90">Adjustment Type</Label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setOperationType("ADD")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                  operationType === "ADD"
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-xs"
                    : "bg-card/40 border-white/[0.08] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                }`}
              >
                <ArrowUpCircle className="h-3.5 w-3.5" />
                Receive
              </button>
              <button
                type="button"
                onClick={() => setOperationType("DEDUCT")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                  operationType === "DEDUCT"
                    ? "bg-rose-500/15 border-rose-500/30 text-rose-400 shadow-xs"
                    : "bg-card/40 border-white/[0.08] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                }`}
              >
                <ArrowDownCircle className="h-3.5 w-3.5" />
                Deduct
              </button>
              <button
                type="button"
                onClick={() => setOperationType("ADJUST")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-semibold transition-all ${
                  operationType === "ADJUST"
                    ? "bg-cyan-500/15 border-cyan-500/30 text-cyan-400 shadow-xs"
                    : "bg-card/40 border-white/[0.08] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Set Total
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount" className="text-xs font-medium text-foreground/90">
              {operationType === "ADD" && "Quantity to Add (Receive)"}
              {operationType === "DEDUCT" && "Quantity to Deduct"}
              {operationType === "ADJUST" && "Actual Physical Count on Hand"}
            </Label>
            <Input
              id="amount"
              type="number"
              min={operationType === "ADJUST" ? "0" : "0.01"}
              step="any"
              placeholder={operationType === "ADJUST" ? currentQuantity.toString() : "Enter quantity"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              disabled={isSubmitting}
              className="h-9 text-xs sm:text-sm font-mono bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-medium text-foreground/90">Reason / Reference / PO Number</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="e.g. Received shipment PO-8834 or quarterly physical inventory cycle count"
              rows={2}
              disabled={isSubmitting}
              className="text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50 resize-none"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="w-full sm:w-auto h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20"
              disabled={isSubmitting || projectedTotal < 0}
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Adjustment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}