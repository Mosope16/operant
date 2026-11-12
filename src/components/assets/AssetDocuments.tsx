"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { AssetDocument } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { FileText, Download, Trash2, Image as ImageIcon, Loader2, UploadCloud } from "lucide-react";
import { uploadAssetDocumentAction, getAssetDocumentsAction, deleteAssetDocumentAction } from "@/app/actions/assets";
import { format } from "date-fns";

interface AssetDocumentsProps {
  assetId: string;
}

export function AssetDocuments({ assetId }: AssetDocumentsProps) {
  const [documents, setDocuments] = useState<AssetDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const docs = await getAssetDocumentsAction(assetId);
        setDocuments(docs);
      } catch (error) {
        console.error("Failed to fetch documents", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDocuments();
  }, [assetId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("file", file);
        const newDoc = await uploadAssetDocumentAction(assetId, formData);
        setDocuments((prev) => [newDoc, ...prev]);
      } catch (error) {
        console.error("Upload failed", error);
        alert(error instanceof Error ? error.message : "Upload failed");
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (docId: string, url: string) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    startTransition(async () => {
      try {
        await deleteAssetDocumentAction(docId, url);
        setDocuments((prev) => prev.filter((d) => d.id !== docId));
      } catch (error) {
        console.error("Delete failed", error);
        alert("Failed to delete document");
      }
    });
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "Unknown size";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getFileIcon = (mimeType: string | null) => {
    if (mimeType?.startsWith('image/')) return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    return <FileText className="w-4 h-4 text-cyan-400" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-muted-foreground tracking-wider uppercase font-mono flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-emerald-400" /> Documents & Manuals
        </h3>
      </div>
      
      <div className="rounded-xl border border-dashed border-white/[0.12] bg-white/[0.02] p-5 text-center transition-all hover:border-emerald-500/40 hover:bg-white/[0.04]">
        <p className="text-xs text-muted-foreground mb-3">Upload manuals, specs, inspection reports, or warranty documents.</p>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
        />
        
        <Button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isPending}
          variant="outline" 
          size="sm" 
          className="h-8 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08] hover:text-foreground backdrop-blur-sm"
        >
          {isPending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />}
          Select File to Upload
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-4">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
        </div>
      ) : documents.length > 0 ? (
        <div className="space-y-2 mt-3">
          {documents.map((doc) => (
            <div key={doc.id} className="rounded-xl border border-white/[0.07] bg-card/40 backdrop-blur-sm p-3 flex items-center justify-between group hover:border-white/[0.14] hover:bg-card/60 transition-all">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="shrink-0 p-2 bg-white/[0.04] rounded-lg border border-white/[0.06]">
                  {getFileIcon(doc.mimeType)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{doc.name}</p>
                  <p className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5 mt-0.5">
                    <span className="uppercase">{doc.mimeType?.split('/')[1] || doc.type || 'FILE'}</span>
                    <span>•</span>
                    <span>{formatFileSize(doc.size)}</span>
                    <span>•</span>
                    <span>{format(new Date(doc.createdAt), 'MMM dd, yyyy')}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                <a href={(doc as any).downloadUrl || `/api/assets/${assetId}/documents/${doc.id}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-emerald-400 hover:bg-emerald-500/10">
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </a>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleDelete(doc.id, doc.documentUrl)}
                  disabled={isPending}
                  className="h-7 w-7 text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}