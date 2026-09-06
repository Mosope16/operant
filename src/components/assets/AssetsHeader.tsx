"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { BulkUploadModal } from "./BulkUploadModal";

interface AssetsHeaderProps {
  onRegisterClick: () => void;
}

export function AssetsHeader({ onRegisterClick }: AssetsHeaderProps) {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Assets</h1>
        <p className="text-slate-400 mt-1">
          Monitor equipment health and register new machines for tracking.
        </p>
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Button variant="outline" className="flex-1 sm:flex-none border-slate-700 hover:bg-slate-800 text-slate-300">
          Manage Types
        </Button>
        <Button 
          variant="outline" 
          onClick={() => setUploadModalOpen(true)}
          className="flex-1 sm:flex-none border-slate-700 hover:bg-slate-800 text-slate-300"
        >
          Bulk upload
        </Button>
        <Button onClick={onRegisterClick} className="hidden md:flex bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="mr-2 w-4 h-4" />
          Register Asset
        </Button>
      </div>

      {/* Mobile FAB */}
      <Button 
        onClick={onRegisterClick} 
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-900/50 z-50 p-0 flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </Button>

      <BulkUploadModal isOpen={uploadModalOpen} onOpenChange={setUploadModalOpen} />
    </div>
  );
}
