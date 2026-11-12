"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { updateWorkOrderStatus } from "@/app/actions/work-orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Camera, CheckCircle2, PlayCircle, Loader2, ListTodo } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { toggleChecklistItem } from "@/app/actions/checklists";

type WorkOrderWithAsset = {
  id: string;
  title: string;
  status: string;
  priority: string;
  imageUrl: string | null;
  asset: { name: string; location: { name: string } | null };
  checklistItems?: { id: string; text: string; isCompleted: boolean }[];
};

export default function WorkOrderDetailClient({
  workOrder,
  orgId,
}: {
  workOrder: WorkOrderWithAsset;
  orgId: string;
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(workOrder.status);
  const [imagePreview, setImagePreview] = useState<string | null>(workOrder.imageUrl);
  const [checklist, setChecklist] = useState(workOrder.checklistItems || []);

  const hasIncompleteChecklist = checklist.some(item => !item.isCompleted);

  const handleStatusChange = async (newStatus: "IN_PROGRESS" | "COMPLETED") => {
    setIsUpdating(true);
    try {
      if (newStatus === "COMPLETED") {
        await updateWorkOrderStatus(workOrder.id, newStatus);
      } else {
        await updateWorkOrderStatus(workOrder.id, newStatus);
      }
      setCurrentStatus(newStatus);
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleChecklist = async (itemId: string, checked: boolean) => {
    setChecklist(prev => prev.map(item => item.id === itemId ? { ...item, isCompleted: checked } : item));
    try {
      await toggleChecklistItem(itemId, checked);
    } catch (error) {
      setChecklist(prev => prev.map(item => item.id === itemId ? { ...item, isCompleted: !checked } : item));
      console.error("Failed to toggle checklist item", error);
    }
  };

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-24 max-w-3xl">
      {/* Header Info */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">{workOrder.title}</h1>
        <div className="flex items-center gap-2">
          <Badge 
            variant="outline"
            className={currentStatus === "COMPLETED" 
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" 
              : "bg-cyan-500/10 text-cyan-400 border-cyan-500/25"}
          >
            {currentStatus}
          </Badge>
          <Badge variant="outline" className="text-emerald-400 border-emerald-500/25 bg-emerald-500/10">
            {workOrder.priority}
          </Badge>
        </div>
      </div>

      {/* Asset Info Card */}
      <Card className="rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md">
        <CardHeader className="pb-2 border-b border-white/[0.06]">
          <CardTitle className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">Asset Information</CardTitle>
        </CardHeader>
        <CardContent className="pt-3.5">
          <p className="font-semibold text-foreground text-sm sm:text-base">{workOrder.asset.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{workOrder.asset.location?.name || "No location assigned"}</p>
        </CardContent>
      </Card>

      {/* Checklist */}
      {checklist.length > 0 && (
        <Card className="rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md">
          <CardHeader className="pb-2 border-b border-white/[0.06]">
            <div className="flex items-center gap-2 text-muted-foreground">
              <ListTodo className="w-4 h-4 text-emerald-400" />
              <CardTitle className="text-xs font-mono font-semibold uppercase tracking-wider">Maintenance Checklist</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3.5 pt-4">
            {checklist.map(item => (
              <div key={item.id} className="flex items-start space-x-3">
                <Checkbox 
                  id={`chk-${item.id}`} 
                  checked={item.isCompleted} 
                  onCheckedChange={(c) => handleToggleChecklist(item.id, c as boolean)}
                  disabled={currentStatus !== "IN_PROGRESS"}
                  className="mt-0.5 border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500"
                />
                <label 
                  htmlFor={`chk-${item.id}`} 
                  className={`text-xs sm:text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer ${
                    item.isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
                  }`}
                >
                  {item.text}
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Evidence Upload */}
      {(currentStatus === "IN_PROGRESS" || (currentStatus === "COMPLETED" && imagePreview)) && (
        <Card className="rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md shadow-md overflow-hidden">
          <CardHeader className="pb-2 border-b border-white/[0.06]">
            <CardTitle className="text-xs font-mono font-semibold uppercase tracking-wider text-muted-foreground">Completion Evidence</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center p-6 bg-white/[0.01] min-h-[200px]">
            {imagePreview ? (
              <img src={imagePreview} alt="Evidence" className="w-full h-auto rounded-xl object-cover max-h-[300px] border border-white/[0.08]" />
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:text-emerald-400 transition-colors py-6">
                <div className="p-3 rounded-full bg-white/[0.04] border border-white/[0.08] mb-3 text-emerald-400">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="text-xs sm:text-sm font-medium text-foreground">Tap to take photo or attach image</span>
                <span className="text-[11px] text-muted-foreground mt-1">Proof of completion required</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageCapture} />
              </label>
            )}
          </CardContent>
        </Card>
      )}

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-card/85 backdrop-blur-xl border-t border-white/[0.08] shadow-2xl md:static md:bg-transparent md:border-0 md:p-0 md:shadow-none z-30">
        {currentStatus === "OPEN" && (
          <Button 
            className="w-full h-12 text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-950/50 border border-emerald-400/20"
            onClick={() => handleStatusChange("IN_PROGRESS")}
            disabled={isUpdating}
          >
            {isUpdating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <PlayCircle className="w-5 h-5 mr-2" />}
            Start Work
          </Button>
        )}
        
        {currentStatus === "IN_PROGRESS" && (
          <Button 
            className="w-full h-12 text-sm font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-950/50 border border-emerald-400/20 disabled:opacity-50"
            onClick={() => handleStatusChange("COMPLETED")}
            disabled={isUpdating || !imagePreview || hasIncompleteChecklist}
          >
            {isUpdating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
            {hasIncompleteChecklist ? "Complete Checklist First" : imagePreview ? "Complete Work Order" : "Photo Required to Complete"}
          </Button>
        )}
      </div>
    </div>
  );
}