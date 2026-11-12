"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateWorkspaceSettingsAction } from "@/app/actions/workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Users, HardDrive, Building2, MapPin, Tags, CheckCircle2, AlertCircle, Copy, Check } from "lucide-react";
import Link from "next/link";

interface GeneralSettingsTabProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  metrics: {
    totalUsers: number;
    totalAssets: number;
    totalDepartments: number;
    totalLocations: number;
    totalCategories: number;
  };
}

export function GeneralSettingsTab({ tenant, metrics }: GeneralSettingsTabProps) {
  const router = useRouter();
  const [name, setName] = useState(tenant.name);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(tenant.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!name.trim() || name.trim().length < 2) {
      setFeedback({ type: "error", message: "Company name must be at least 2 characters." });
      return;
    }

    startTransition(async () => {
      const res = await updateWorkspaceSettingsAction({ name: name.trim() });
      if (res.success) {
        setFeedback({ type: "success", message: "Workspace name updated successfully." });
        router.refresh();
      } else {
        setFeedback({ type: "error", message: res.error || "Failed to update workspace." });
      }
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">General Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage your organization&apos;s identity, subdomain, and workspace profile.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 text-sm border backdrop-blur-md animate-in fade-in duration-200 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-destructive/10 border-destructive/20 text-destructive"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        <Link
          href="/team"
          className="p-3 sm:p-3.5 rounded-xl glass-card hover:border-emerald-500/30 transition-all group relative overflow-hidden flex flex-col justify-between min-w-0"
        >
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium truncate">Team</span>
            <Users className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground truncate">{metrics.totalUsers}</div>
          <span className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Active members</span>
        </Link>

        <Link
          href="/assets"
          className="p-3 sm:p-3.5 rounded-xl glass-card hover:border-emerald-500/30 transition-all group relative overflow-hidden flex flex-col justify-between min-w-0"
        >
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium truncate">Assets</span>
            <HardDrive className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground truncate">{metrics.totalAssets}</div>
          <span className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Tracked units</span>
        </Link>

        <Link
          href="/workspace?tab=departments"
          className="p-3 sm:p-3.5 rounded-xl glass-card hover:border-emerald-500/30 transition-all group relative overflow-hidden flex flex-col justify-between min-w-0"
        >
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium truncate">Departments</span>
            <Building2 className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground truncate">{metrics.totalDepartments}</div>
          <span className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Operational units</span>
        </Link>

        <Link
          href="/workspace?tab=locations"
          className="p-3 sm:p-3.5 rounded-xl glass-card hover:border-emerald-500/30 transition-all group relative overflow-hidden flex flex-col justify-between min-w-0"
        >
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium truncate">Locations</span>
            <MapPin className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground truncate">{metrics.totalLocations}</div>
          <span className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Physical sites</span>
        </Link>

        <Link
          href="/workspace?tab=categories"
          className="p-3 sm:p-3.5 rounded-xl glass-card hover:border-emerald-500/30 transition-all group relative overflow-hidden flex flex-col justify-between min-w-0"
        >
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium truncate">Categories</span>
            <Tags className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors shrink-0" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono tracking-tight text-foreground truncate">{metrics.totalCategories}</div>
          <span className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Equipment classes</span>
        </Link>
      </div>

      {/* Main Settings Form */}
      <Card className="glass-card border-white/[0.08] relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Workspace Identity</CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Update your primary company details used across work orders and reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Organization / Company Name
              </Label>
              <Input
                id="companyName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Manufacturing"
                className="max-w-lg bg-background/50 border-white/[0.08] focus:border-emerald-500/50"
                disabled={isPending}
                required
              />
              <p className="text-[11px] text-muted-foreground">
                This name appears on exported PDF maintenance reports and user invitations.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Workspace Subdomain</Label>
              <div className="flex items-center max-w-lg">
                <Input
                  value={tenant.slug}
                  disabled
                  className="rounded-r-none bg-background/30 border-white/[0.08] cursor-not-allowed text-muted-foreground font-mono text-xs"
                />
                <div className="h-9 px-3 flex items-center bg-white/[0.03] border border-l-0 border-white/[0.08] rounded-r-md text-xs font-mono text-muted-foreground select-none">
                  .operant.app
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Subdomain slug assigned during workspace creation.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tenant ID</Label>
              <div className="flex items-center gap-2 max-w-lg">
                <code className="text-xs bg-background/60 border border-white/[0.08] px-2.5 py-1.5 rounded-md font-mono text-muted-foreground flex-1 truncate">
                  {tenant.id}
                </code>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyId}
                  className="shrink-0 gap-1.5 text-xs h-8 border-white/[0.08] hover:bg-white/[0.06]"
                >
                  {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>

            <div className="pt-3 flex items-center gap-4 text-xs text-muted-foreground border-t border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span>Status:</span>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] font-mono px-2 py-0.5 rounded-full">
                  {tenant.isActive ? "ACTIVE" : "INACTIVE"}
                </Badge>
              </div>
              <span className="text-muted-foreground/40">•</span>
              <div>
                Created: <span className="text-foreground font-medium">{new Date(tenant.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={isPending || name.trim() === tenant.name}
                className="bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/20 min-w-[130px]"
              >
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

