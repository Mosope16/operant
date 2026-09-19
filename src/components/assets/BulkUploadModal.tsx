"use client";

import { useState, useRef, useTransition } from "react";
import Papa from "papaparse";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { bulkImportAssetsAction } from "@/app/actions/assets";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface BulkUploadModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

type Step = 'UPLOAD' | 'MAP' | 'PREVIEW' | 'RESULT';

interface ParsedRow {
  [key: string]: string;
}

const REQUIRED_FIELDS = [
  { key: 'assetCode', label: 'Asset Code' },
  { key: 'name', label: 'Asset Name' },
  { key: 'locationName', label: 'Location' },
  { key: 'categoryName', label: 'Category' },
];

const OPTIONAL_FIELDS = [
  { key: 'status', label: 'Status' },
  { key: 'manufacturer', label: 'Manufacturer' },
  { key: 'model', label: 'Model' },
  { key: 'serialNumber', label: 'Serial Number' },
  { key: 'purchaseDate', label: 'Purchase Date (YYYY-MM-DD)' },
  { key: 'purchaseCost', label: 'Purchase Cost' },
];

export function BulkUploadModal({ isOpen, onOpenChange }: BulkUploadModalProps) {
  const [step, setStep] = useState<Step>('UPLOAD');
  const [headers, setHeaders] = useState<string[]>([]);
  const [data, setData] = useState<ParsedRow[]>([]);
  
  // Mapping of internal field key -> CSV header name
  const [mapping, setMapping] = useState<Record<string, string>>({});
  
  const [isPending, startTransition] = useTransition();
  const [importResult, setImportResult] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReset = () => {
    setStep('UPLOAD');
    setHeaders([]);
    setData([]);
    setMapping({});
    setImportResult(null);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) handleReset();
    onOpenChange(open);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File exceeds 10MB limit.");
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.meta.fields) {
          setHeaders(results.meta.fields);
          setData(results.data as ParsedRow[]);
          
          // Auto-map if possible
          const initialMap: Record<string, string> = {};
          const lowerHeaders = results.meta.fields.map(h => h.toLowerCase());
          
          [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS].forEach(field => {
            const matchIndex = lowerHeaders.findIndex(h => h.includes(field.label.toLowerCase()) || field.label.toLowerCase().includes(h));
            if (matchIndex !== -1) {
              initialMap[field.key] = results.meta.fields![matchIndex];
            }
          });
          
          setMapping(initialMap);
          setStep('MAP');
        } else {
          alert("Could not read headers from CSV.");
        }
      },
      error: (error) => {
        alert("Error parsing CSV: " + error.message);
      }
    });
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Asset Code,Asset Name,Location,Category,Status,Manufacturer,Model,Serial Number,Purchase Date,Purchase Cost\n"
      + "AST-001,Midas M32,Studio A,Audio Equipment,OPERATIONAL,Midas,M32,12345,2025-01-15,2500000";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "operant_assets_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = () => {
    // Basic client side check
    const missing = REQUIRED_FIELDS.filter(f => !mapping[f.key]);
    if (missing.length > 0) {
      alert(`Missing required mappings: ${missing.map(m => m.label).join(', ')}`);
      return;
    }
    setStep('PREVIEW');
  };

  const getMappedRows = () => {
    return data.map(row => {
      const mappedRow: any = {};
      Object.entries(mapping).forEach(([internalKey, csvHeader]) => {
        if (csvHeader) {
          mappedRow[internalKey] = row[csvHeader];
        }
      });
      return mappedRow;
    });
  };

  const handleImport = () => {
    const rows = getMappedRows();
    
    startTransition(async () => {
      try {
        const result = await bulkImportAssetsAction(rows);
        setImportResult(result);
        setStep('RESULT');
      } catch (error: any) {
        alert(error.message || "Import failed");
      }
    });
  };

  const renderMappingSelect = (fieldKey: string, fieldLabel: string, isRequired: boolean) => (
    <div className="grid grid-cols-2 gap-4 items-center" key={fieldKey}>
      <div className="text-sm font-medium text-foreground/80">
        {fieldLabel} {isRequired && <span className="text-rose-500">*</span>}
      </div>
      <select 
        className="w-full bg-background border border-border rounded-md p-2 text-sm text-foreground"
        value={mapping[fieldKey] || ''}
        onChange={(e) => setMapping(prev => ({ ...prev, [fieldKey]: e.target.value }))}
      >
        <option value="">-- Ignore --</option>
        {headers.map(h => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-muted border-border text-foreground">
        
        {step === 'UPLOAD' && (
          <>
            <DialogHeader>
              <DialogTitle>Import Assets</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Upload a CSV containing your asset register.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div 
                className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:bg-muted/50 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-foreground font-medium">Click to upload CSV</p>
                <p className="text-xs text-muted-foreground mt-1">Maximum file size: 10 MB</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".csv" 
                  onChange={handleFileUpload} 
                />
              </div>
              <div className="flex justify-end">
                <Button variant="link" className="text-emerald-500 p-0" onClick={downloadTemplate}>
                  Download CSV Template
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 'MAP' && (
          <>
            <DialogHeader>
              <DialogTitle>Map your CSV columns</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-6 max-h-[60vh] overflow-y-auto pr-2">
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">Required Fields</h4>
                {REQUIRED_FIELDS.map(f => renderMappingSelect(f.key, f.label, true))}
              </div>
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">Optional Fields</h4>
                {OPTIONAL_FIELDS.map(f => renderMappingSelect(f.key, f.label, false))}
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep('UPLOAD')} className="border-border text-foreground/80">
                Back
              </Button>
              <Button onClick={handlePreview} className="bg-emerald-600 hover:bg-emerald-700 text-foreground">
                Preview & Validate
              </Button>
            </div>
          </>
        )}

        {step === 'PREVIEW' && (
          <>
            <DialogHeader>
              <DialogTitle>Preview Import</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="bg-muted/50 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-500 h-5 w-5" />
                  <div>
                    <p className="font-medium text-foreground">{data.length} rows ready</p>
                    <p className="text-sm text-muted-foreground">Database validation will occur during import.</p>
                  </div>
                </div>
              </div>

              <div className="border border-border rounded-md overflow-hidden max-h-[40vh] overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/80 text-foreground/80 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Asset Code</th>
                      <th className="px-4 py-3">Asset Name</th>
                      <th className="px-4 py-3">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {getMappedRows().slice(0, 50).map((row, i) => (
                      <tr key={i} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-mono text-foreground/80">{row.assetCode}</td>
                        <td className="px-4 py-3 text-foreground">{row.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{row.locationName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.length > 50 && (
                  <div className="p-3 text-center text-xs text-muted-foreground bg-muted/30 border-t border-border">
                    Showing first 50 rows...
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep('MAP')} disabled={isPending} className="border-border text-foreground/80">
                Back
              </Button>
              <Button onClick={handleImport} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-foreground">
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Import {data.length} Assets
              </Button>
            </div>
          </>
        )}

        {step === 'RESULT' && importResult && (
          <>
            <DialogHeader>
              <DialogTitle>Import Complete</DialogTitle>
            </DialogHeader>
            <div className="mt-6 space-y-6">
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-emerald-500">{importResult.imported}</p>
                  <p className="text-xs text-muted-foreground uppercase mt-1">Imported</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-amber-500">{importResult.skipped?.length || 0}</p>
                  <p className="text-xs text-muted-foreground uppercase mt-1">Skipped</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-rose-500">{importResult.errors?.length || 0}</p>
                  <p className="text-xs text-muted-foreground uppercase mt-1">Failed</p>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-4 max-h-[30vh] overflow-y-auto">
                  <h4 className="text-sm font-semibold text-rose-400 flex items-center gap-2 mb-3">
                    <AlertCircle className="h-4 w-4" /> Import Errors
                  </h4>
                  <ul className="space-y-2 text-sm text-foreground/80">
                    {importResult.errors.map((e: any, i: number) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-muted-foreground shrink-0 w-12">Row {e.row}</span>
                        <span>{e.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="mt-8 flex justify-end">
              <Button onClick={() => handleOpenChange(false)} className="bg-muted/80 hover:bg-muted/60 text-foreground">
                Close & View Assets
              </Button>
            </div>
          </>
        )}

      </DialogContent>
    </Dialog>
  );
}
