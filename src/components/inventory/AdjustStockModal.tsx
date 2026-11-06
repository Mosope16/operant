"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    // Exact count entered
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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Adjust Stock Level
          </DialogTitle>
          <DialogDescription>
            {item.name} &bull; <span className="font-mono">{item.partNumber}</span>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {error && (
            <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <div className="p-3 bg-muted/50 rounded-lg flex items-center justify-between border">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Current In Stock</p>
              <p className="text-2xl font-bold text-foreground">{currentQuantity}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Projected Stock</p>
              <p
                className={`text-2xl font-bold ${
                  projectedTotal < 0
                    ? "text-rose-500"
                    : projectedTotal <= item.minimumQuantity
                    ? "text-amber-500"
                    : "text-emerald-500"
                }`}
              >
                {isNaN(projectedTotal) ? currentQuantity : projectedTotal}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Adjustment Type</Label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setOperationType("ADD")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all ${
                  operationType === "ADD"
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                    : "bg-background border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <ArrowUpCircle className="h-4 w-4" />
                Receive Stock
              </button>
              <button
                type="button"
                onClick={() => setOperationType("DEDUCT")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all ${
                  operationType === "DEDUCT"
                    ? "bg-rose-500/10 border-rose-500 text-rose-600 dark:text-rose-400"
                    : "bg-background border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <ArrowDownCircle className="h-4 w-4" />
                Deduct Stock
              </button>
              <button
                type="button"
                onClick={() => setOperationType("ADJUST")}
                className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all ${
                  operationType === "ADJUST"
                    ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400"
                    : "bg-background border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <RefreshCw className="h-4 w-4" />
                Set Total
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount">
              {operationType === "ADD" && "Quantity to Add (Receive)"}
              {operationType === "DEDUCT" && "Quantity to Deduct"}
              {operationType === "ADJUST" && "Actual Count on Hand"}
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
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Reason / Notes / PO Number</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="e.g. Received shipment PO-8834 or quarterly physical inventory cycle count"
              rows={2}
              disabled={isSubmitting}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
              disabled={isSubmitting || projectedTotal < 0}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Adjustment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

