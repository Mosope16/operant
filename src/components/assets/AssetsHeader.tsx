"use client";

import { Button } from "@/components/ui/button";
import { Plus, UploadCloud, Layers } from "lucide-react";
import { useState } from "react";
import { BulkUploadModal } from "./BulkUploadModal";

interface AssetsHeaderProps {
  onRegisterClick: () => void;
  canManage?: boolean;
}

export function AssetsHeader({ onRegisterClick, canManage = true }: AssetsHeaderProps) {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Assets</h1>
          <span className="hidden sm:inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
            EQUIPMENT REGISTRY
          </span>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Monitor equipment health, track service history, and register assets.
        </p>
      </div>
      {canManage && (
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Button 
            variant="outline" 
            className="flex-1 sm:flex-none h-9 text-xs border-white/[0.08] bg-card/40 hover:bg-white/[0.06] hover:border-white/[0.15] text-foreground/80 backdrop-blur-sm"
          >
            <Layers className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
            Manage Types
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setUploadModalOpen(true)}
            className="flex-1 sm:flex-none h-9 text-xs border-white/[0.08] bg-card/40 hover:bg-white/[0.06] hover:border-white/[0.15] text-foreground/80 backdrop-blur-sm"
          >
            <UploadCloud className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
            Bulk Upload
          </Button>
          <Button 
            onClick={onRegisterClick} 
            className="hidden md:flex h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20"
          >
            <Plus className="mr-1.5 w-3.5 h-3.5" />
            Register Asset
          </Button>
        </div>
      )}

      {/* Mobile FAB */}
      {canManage && (
        <Button 
          onClick={onRegisterClick} 
          className="md:hidden fixed bottom-6 right-6 w-13 h-13 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-950/60 border border-emerald-400/30 z-50 p-0 flex items-center justify-center transition-transform active:scale-95"
        >
          <Plus className="w-5 h-5" />
        </Button>
      )}

      <BulkUploadModal isOpen={uploadModalOpen} onOpenChange={setUploadModalOpen} />
    </div>
  );
}