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

    Papa.parse<ParsedRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.meta.fields && results.meta.fields.length > 0) {
          setHeaders(results.meta.fields);
          setData(results.data);
          
          // Auto-map where field name roughly matches
          const initialMapping: Record<string, string> = {};
          const allTargetFields = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
          
          allTargetFields.forEach(target => {
            const match = results.meta.fields!.find(h => 
              h.toLowerCase().replace(/[^a-z0-9]/g, '') === target.key.toLowerCase().replace(/[^a-z0-9]/g, '') ||
              h.toLowerCase().replace(/[^a-z0-9]/g, '') === target.label.toLowerCase().replace(/[^a-z0-9]/g, '')
            );
            if (match) {
              initialMapping[target.key] = match;
            }
          });

          setMapping(initialMapping);
          setStep('MAP');
        } else {
          alert("Could not parse columns from CSV file.");
        }
      },
      error: (err) => {
        console.error("CSV Parse Error:", err);
        alert("Failed to read CSV file.");
      }
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadTemplate = () => {
    const csvContent = "Asset Code,Asset Name,Location,Category,Status,Manufacturer,Model,Serial Number,Purchase Date,Purchase Cost\n" +
      "EQ-1001,Main Generator,Building A,Power,OPERATIONAL,Caterpillar,CAT-3516,SN-998811,2023-01-15,45000\n" +
      "HV-2004,Server Room AC,Data Center,HVAC,OPERATIONAL,Daikin,VRV-IV,DK-445522,2022-06-10,12500";
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "assets_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreview = () => {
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
      <div className="text-xs font-medium text-foreground/80">
        {fieldLabel} {isRequired && <span className="text-rose-400 font-bold">*</span>}
      </div>
      <select 
        className="w-full bg-card/50 border border-white/[0.08] rounded-lg p-2 text-xs text-foreground focus:border-emerald-500/50 backdrop-blur-sm"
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
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[620px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        
        {step === 'UPLOAD' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Import Assets via CSV</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Upload a spreadsheet to register equipment in bulk.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div 
                className="border-2 border-dashed border-white/[0.12] bg-white/[0.02] rounded-xl p-10 text-center hover:bg-white/[0.04] hover:border-emerald-500/40 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-emerald-400 mb-3">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="text-xs sm:text-sm text-foreground font-medium">Click to browse and upload CSV</p>
                <p className="text-[11px] text-muted-foreground mt-1">Maximum file size: 10 MB</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept=".csv" 
                  onChange={handleFileUpload} 
                />
              </div>
              <div className="flex justify-end">
                <Button variant="link" className="text-xs text-emerald-400 hover:text-emerald-300 p-0" onClick={downloadTemplate}>
                  Download CSV Template (.csv)
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 'MAP' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Map CSV Columns</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Match your CSV headers to Operant asset registry fields.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-5 max-h-[55vh] overflow-y-auto pr-2">
              <div className="space-y-3">
                <h4 className="text-[11px] font-mono font-semibold text-emerald-400 uppercase tracking-wider">Required Fields</h4>
                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-card/40 p-3.5 backdrop-blur-sm">
                  {REQUIRED_FIELDS.map(f => renderMappingSelect(f.key, f.label, true))}
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-[11px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">Optional Fields</h4>
                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-card/40 p-3.5 backdrop-blur-sm">
                  {OPTIONAL_FIELDS.map(f => renderMappingSelect(f.key, f.label, false))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep('UPLOAD')} className="h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
                Back
              </Button>
              <Button onClick={handlePreview} className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                Preview & Validate
              </Button>
            </div>
          </>
        )}

        {step === 'PREVIEW' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Preview Asset Import</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-emerald-400 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-medium text-xs sm:text-sm text-foreground">{data.length} rows parsed and ready</p>
                    <p className="text-[11px] text-muted-foreground">Validation will run against existing records during import.</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md overflow-hidden max-h-[35vh] overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white/[0.03] border-b border-white/[0.06] text-muted-foreground font-mono text-[11px] uppercase">
                    <tr>
                      <th className="px-3.5 py-2.5">Asset Code</th>
                      <th className="px-3.5 py-2.5">Asset Name</th>
                      <th className="px-3.5 py-2.5">Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {getMappedRows().slice(0, 50).map((row, i) => (
                      <tr key={i} className="hover:bg-white/[0.02]">
                        <td className="px-3.5 py-2 font-mono text-emerald-400">{row.assetCode}</td>
                        <td className="px-3.5 py-2 text-foreground/90">{row.name}</td>
                        <td className="px-3.5 py-2 text-muted-foreground">{row.locationName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.length > 50 && (
                  <div className="p-2.5 text-center text-[11px] text-muted-foreground bg-white/[0.02] border-t border-white/[0.06]">
                    Showing first 50 rows of {data.length}...
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep('MAP')} disabled={isPending} className="h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
                Back
              </Button>
              <Button onClick={handleImport} disabled={isPending} className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                {isPending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
                Import {data.length} Assets
              </Button>
            </div>
          </>
        )}

        {step === 'RESULT' && importResult && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Import Summary</DialogTitle>
            </DialogHeader>
            <div className="mt-6 space-y-5">
              
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-center">
                  <p className="text-2xl font-bold font-mono text-emerald-400">{importResult.imported}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-mono mt-1">Imported</p>
                </div>
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-center">
                  <p className="text-2xl font-bold font-mono text-amber-400">{importResult.skipped?.length || 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-mono mt-1">Skipped</p>
                </div>
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3.5 text-center">
                  <p className="text-2xl font-bold font-mono text-rose-400">{importResult.errors?.length || 0}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-mono mt-1">Failed</p>
                </div>
              </div>

              {importResult.errors && importResult.errors.length > 0 && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 max-h-[30vh] overflow-y-auto">
                  <h4 className="text-xs font-semibold text-rose-400 flex items-center gap-2 mb-2.5">
                    <AlertCircle className="h-4 w-4" /> Import Issues
                  </h4>
                  <ul className="space-y-1.5 text-xs text-foreground/80">
                    {importResult.errors.map((e: any, i: number) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-muted-foreground font-mono shrink-0 w-12">Row {e.row}:</span>
                        <span>{e.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="mt-6 flex justify-end">
              <Button onClick={() => handleOpenChange(false)} className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20">
                Close & View Registry
              </Button>
            </div>
          </>
        )}

      </DialogContent>
    </Dialog>
  );
}