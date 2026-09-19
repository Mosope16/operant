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
        // Here we can eventually call completeWorkOrder with the image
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
    // Optimistic update
    setChecklist(prev => prev.map(item => item.id === itemId ? { ...item, isCompleted: checked } : item));
    try {
      await toggleChecklistItem(itemId, checked);
    } catch (error) {
      // Revert on error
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
    <div className="flex flex-col gap-6 pb-24">
      {/* Header Info */}
      <div>
        <h1 className="text-2xl font-bold mb-2">{workOrder.title}</h1>
        <div className="flex items-center gap-2">
          <Badge variant={currentStatus === "COMPLETED" ? "default" : "secondary"}>
            {currentStatus}
          </Badge>
          <Badge variant="outline" className="text-emerald-500 border-emerald-500/20">
            {workOrder.priority}
          </Badge>
        </div>
      </div>

      {/* Asset Info Card */}
      <Card className="bg-muted/50 border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-muted-foreground">Asset Information</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-semibold">{workOrder.asset.name}</p>
          <p className="text-sm text-muted-foreground">{workOrder.asset.location?.name || "No location"}</p>
        </CardContent>
      </Card>

      {/* Checklist */}
      {checklist.length > 0 && (
        <Card className="bg-muted/50 border-border">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <ListTodo className="w-4 h-4" />
              <CardTitle className="text-sm">Maintenance Checklist</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {checklist.map(item => (
              <div key={item.id} className="flex items-start space-x-3">
                <Checkbox 
                  id={`chk-${item.id}`} 
                  checked={item.isCompleted} 
                  onCheckedChange={(c) => handleToggleChecklist(item.id, c as boolean)}
                  disabled={currentStatus !== "IN_PROGRESS"}
                  className="mt-0.5"
                />
                <label 
                  htmlFor={`chk-${item.id}`} 
                  className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${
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

      {/* Evidence Upload (Only if IN_PROGRESS or COMPLETED with image) */}
      {(currentStatus === "IN_PROGRESS" || (currentStatus === "COMPLETED" && imagePreview)) && (
        <Card className="bg-muted/50 border-border overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Completion Evidence</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center p-6 bg-background/50 min-h-[200px]">
            {imagePreview ? (
              <img src={imagePreview} alt="Evidence" className="w-full h-auto rounded-md object-cover max-h-[300px]" />
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer hover:text-emerald-400 transition-colors">
                <Camera className="w-12 h-12 mb-2 text-muted-foreground" />
                <span className="text-sm font-medium">Tap to capture photo</span>
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImageCapture} />
              </label>
            )}
          </CardContent>
        </Card>
      )}

      {/* Floating Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border shadow-xl md:static md:bg-transparent md:border-0 md:p-0 md:shadow-none">
        {currentStatus === "OPEN" && (
          <Button 
            className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-500 text-foreground rounded-xl shadow-lg"
            onClick={() => handleStatusChange("IN_PROGRESS")}
            disabled={isUpdating}
          >
            {isUpdating ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <PlayCircle className="w-6 h-6 mr-2" />}
            Start Work
          </Button>
        )}
        
        {currentStatus === "IN_PROGRESS" && (
          <Button 
            className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-500 text-foreground rounded-xl shadow-lg"
            onClick={() => handleStatusChange("COMPLETED")}
            disabled={isUpdating || !imagePreview || hasIncompleteChecklist} // Require image and completed checklist
          >
            {isUpdating ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : <CheckCircle2 className="w-6 h-6 mr-2" />}
            {hasIncompleteChecklist ? "Complete Checklist First" : imagePreview ? "Complete Work Order" : "Photo Required to Complete"}
          </Button>
        )}
      </div>
    </div>
  );
}
