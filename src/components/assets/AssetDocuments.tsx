"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { AssetDocument } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { FileText, Download, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";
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
    if (mimeType?.startsWith('image/')) return <ImageIcon className="w-5 h-5 text-emerald-500" />;
    return <FileText className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-muted-foreground tracking-wider uppercase flex items-center gap-2">
          <FileText className="w-4 h-4" /> Documents
        </h3>
      </div>
      
      <div className="bg-muted rounded-lg border border-border border-dashed p-6 text-center">
        <p className="text-sm text-muted-foreground mb-4">Upload manuals, receipts, photos, etc.</p>
        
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
          className="border-border text-foreground/80 hover:bg-muted hover:text-foreground"
        >
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
          Upload Document
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-4">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : documents.length > 0 ? (
        <div className="space-y-2 mt-4">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-muted border border-border rounded-lg p-3 flex items-center justify-between group">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="shrink-0 p-2 bg-muted/50 rounded-md">
                  {getFileIcon(doc.mimeType)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                    <span className="uppercase">{doc.mimeType?.split('/')[1] || doc.type || 'FILE'}</span>
                    <span>•</span>
                    <span>{formatFileSize(doc.size)}</span>
                    <span>•</span>
                    <span>{format(new Date(doc.createdAt), 'MMM dd, yyyy')}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <a href={(doc as any).downloadUrl || `/api/assets/${assetId}/documents/${doc.id}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted">
                    <Download className="h-4 w-4" />
                  </Button>
                </a>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => handleDelete(doc.id, doc.documentUrl)}
                  disabled={isPending}
                  className="h-8 w-8 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
