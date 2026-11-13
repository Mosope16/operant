"use client";

import { useState, useMemo } from "react";
import { CreatePlanDialog } from "./CreatePlanDialog";
import { MaintenancePlanBadge } from "./MaintenancePlanBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarClock, AlertCircle, Clock, CheckCircle2, Search, Play, Pause, Wrench, Loader2 } from "lucide-react";
import { toggleMaintenancePlanAction, generateWorkOrderFromPlanAction } from "@/app/actions/maintenance";

interface MaintenanceClientProps {
  initialPlans: any[];
  stats: {
    totalPlans: number;
    activePlans: number;
    overdueCount: number;
    dueSoonCount: number;
    completedRecordsCount: number;
    complianceRate: number;
  };
  assets: Array<{ id: string; name: string; assetCode: string }>;
  technicians: Array<{ id: string; firstName: string | null; lastName: string | null; email: string }>;
  canManage: boolean;
}

export function MaintenanceClient({
  initialPlans,
  stats,
  assets,
  technicians,
  canManage,
}: MaintenanceClientProps) {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [generatingPlan, setGeneratingPlan] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredPlans = useMemo(() => {
    return initialPlans.filter((plan) => {
      // Tab filter
      if (activeTab === "due-soon" && !plan.isDueSoon) return false;
      if (activeTab === "overdue" && !plan.isOverdue) return false;
      if (activeTab === "paused" && plan.isActive) return false;
      if (activeTab === "all" && !plan.isActive) return false;

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = plan.title.toLowerCase().includes(q);
        const matchesAsset =
          plan.asset?.name?.toLowerCase().includes(q) || plan.asset?.assetCode?.toLowerCase().includes(q);
        return matchesTitle || matchesAsset;
      }

      return true;
    });
  }, [initialPlans, activeTab, searchQuery]);

  async function handleToggleStatus(planId: string, currentActive: boolean) {
    try {
      await toggleMaintenancePlanAction(planId, !currentActive);
    } catch (err: any) {
      alert(err?.message || "Failed to toggle plan status.");
    }
  }

  async function handleGenerateWorkOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!generatingPlan) return;

    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("planId", generatingPlan.id);

    try {
      await generateWorkOrderFromPlanAction(formData);
      setGeneratingPlan(null);
    } catch (err: any) {
      setError(err?.message || "Failed to generate work order.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Preventive Maintenance</h1>
            <span className="hidden sm:inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
              SCHEDULED CYCLES
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Schedule recurring maintenance intervals, monitor servicing deadlines, and dispatch preventive work orders.
          </p>
        </div>
        {canManage && <CreatePlanDialog assets={assets} />}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        {/* Active PM Plans */}
        <div className="group relative overflow-hidden rounded-xl border border-white/[0.08] bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-white/[0.14] hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active PM Plans
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors group-hover:border-emerald-500/30 group-hover:text-emerald-400">
              <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              {stats.activePlans}
            </span>
            <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">recurring schedules</span>
          </div>
        </div>

        {/* Due in 7 Days */}
        <div className="group relative overflow-hidden rounded-xl border border-amber-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-amber-500/40 hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-amber-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-400">
              Due in 7 Days
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              {stats.dueSoonCount}
            </span>
            <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
              upcoming this week
            </span>
          </div>
        </div>

        {/* Overdue Plans */}
        <div className={`group relative overflow-hidden rounded-xl p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:bg-card/80 ${
          stats.overdueCount > 0 
            ? "border border-rose-500/30 bg-card/60 hover:border-rose-500/50" 
            : "border border-white/[0.08] bg-card/60 hover:border-white/[0.14]"
        }`}>
          <div className={`pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full blur-2xl transition-opacity group-hover:opacity-100 ${
            stats.overdueCount > 0 ? "bg-rose-500/20" : "bg-white/[0.03]"
          }`} />
          <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent to-transparent ${
            stats.overdueCount > 0 ? "via-rose-500/60" : "via-white/[0.08]"
          }`} />
          
          <div className="flex items-center justify-between pb-2">
            <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wider ${
              stats.overdueCount > 0 ? "text-rose-400" : "text-muted-foreground"
            }`}>
              Overdue Plans
            </span>
            <div className={`flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border ${
              stats.overdueCount > 0 
                ? "border-rose-500/30 bg-rose-500/10 text-rose-400" 
                : "border-white/[0.08] bg-white/[0.03] text-muted-foreground"
            }`}>
              <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${
              stats.overdueCount > 0 ? "text-rose-400" : "text-foreground"
            }`}>
              {stats.overdueCount}
            </span>
            <span className={`text-[10px] sm:text-xs font-mono ${
              stats.overdueCount > 0 ? "text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20" : "text-muted-foreground"
            }`}>
              {stats.overdueCount > 0 ? "immediate action" : "all up to date"}
            </span>
          </div>
        </div>

        {/* PM Compliance */}
        <div className="group relative overflow-hidden rounded-xl border border-emerald-500/20 bg-card/60 p-4 sm:p-5 backdrop-blur-md shadow-md transition-all duration-200 hover:border-emerald-500/40 hover:bg-card/80">
          <div className="pointer-events-none absolute -top-10 -right-10 h-24 w-24 rounded-full bg-emerald-500/15 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-400">
              PM Compliance
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-foreground">
              {stats.complianceRate}%
            </span>
            <span className="inline-flex items-center text-[10px] sm:text-xs font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              on schedule
            </span>
          </div>
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-start md:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="flex overflow-x-auto no-scrollbar w-full md:w-auto p-1 gap-1 justify-start bg-white/[0.04] rounded-xl border border-white/[0.06] backdrop-blur-sm">
            <TabsTrigger value="all" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Active ({stats.activePlans})
            </TabsTrigger>
            <TabsTrigger value="due-soon" className="shrink-0 gap-1.5 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Due Soon
              {stats.dueSoonCount > 0 && (
                <span className="rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.2 text-[10px] font-mono font-semibold">
                  {stats.dueSoonCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="shrink-0 gap-1.5 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Overdue
              {stats.overdueCount > 0 && (
                <span className="rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.2 text-[10px] font-mono font-semibold">
                  {stats.overdueCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="paused" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Paused
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
          <Input
            placeholder="Search plans by title or asset..."
            className="pl-9 h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Plans Table */}
      <div className="rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
        {filteredPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <CalendarClock className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <h3 className="text-sm sm:text-base font-semibold text-foreground">No maintenance plans found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              {searchQuery
                ? "No preventive plans match your search query."
                : activeTab === "overdue"
                ? "Great news! There is no overdue maintenance across your organization."
                : activeTab === "due-soon"
                ? "No maintenance tasks are due within the next 7 days."
                : "No recurring maintenance plans have been configured yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
                  <TableRow className="hover:bg-transparent border-none">
                    <TableHead className="w-[140px] text-muted-foreground font-semibold text-[11px] uppercase">Status</TableHead>
                    <TableHead className="min-w-[220px] text-muted-foreground font-semibold text-[11px] uppercase">Plan Title & Scope</TableHead>
                    <TableHead className="min-w-[180px] text-muted-foreground font-semibold text-[11px] uppercase">Target Equipment</TableHead>
                    <TableHead className="w-[130px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Recurring Cycle</TableHead>
                    <TableHead className="w-[130px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Next Due Date</TableHead>
                    <TableHead className="w-[130px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Last Serviced</TableHead>
                    <TableHead className="text-right w-[180px] text-muted-foreground font-semibold text-[11px] uppercase">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlans.map((plan) => (
                    <TableRow key={plan.id} className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors">
                      <TableCell>
                        <MaintenancePlanBadge
                          isActive={plan.isActive}
                          isOverdue={plan.isOverdue}
                          isDueSoon={plan.isDueSoon}
                          daysUntilDue={plan.daysUntilDue}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-xs sm:text-sm text-foreground">{plan.title}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          Preventive Maintenance Routine
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-xs text-foreground">{plan.asset?.name}</div>
                        <div className="text-xs font-mono text-emerald-400">{plan.asset?.assetCode}</div>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        Every {plan.frequencyDays} days
                      </TableCell>
                      <TableCell className="text-xs font-mono font-medium text-foreground">
                        {new Date(plan.nextDueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {plan.lastPerformedAt ? new Date(plan.lastPerformedAt).toLocaleDateString() : "Never"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManage && plan.isActive && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs bg-card/60"
                              onClick={() => setGeneratingPlan(plan)}
                            >
                              <Wrench className="h-3.5 w-3.5" />
                              Dispatch WO
                            </Button>
                          )}
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                              onClick={() => handleToggleStatus(plan.id, plan.isActive)}
                              title={plan.isActive ? "Pause Plan" : "Resume Plan"}
                            >
                              {plan.isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-emerald-400" />}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col divide-y divide-white/[0.06] md:hidden">
              {filteredPlans.map((plan) => (
                <div key={plan.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <MaintenancePlanBadge
                      isActive={plan.isActive}
                      isOverdue={plan.isOverdue}
                      isDueSoon={plan.isDueSoon}
                      daysUntilDue={plan.daysUntilDue}
                    />
                    <span className="text-xs font-mono text-muted-foreground">
                      Every {plan.frequencyDays} days
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-xs sm:text-sm text-foreground leading-snug">{plan.title}</h4>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{plan.asset?.name}</span>
                      <span>•</span>
                      <span className="font-mono text-emerald-400">{plan.asset?.assetCode}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06] text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-muted-foreground font-medium block">Next Due</span>
                      <span className={`font-mono ${plan.isOverdue ? "text-rose-400 font-semibold" : "text-foreground font-medium"}`}>
                        {new Date(plan.nextDueDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono text-muted-foreground font-medium block">Last Serviced</span>
                      <span className="font-mono text-muted-foreground">
                        {plan.lastPerformedAt ? new Date(plan.lastPerformedAt).toLocaleDateString() : "Never"}
                      </span>
                    </div>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-2 pt-1">
                      {plan.isActive && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 h-8 text-xs gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 justify-center bg-card/60"
                          onClick={() => setGeneratingPlan(plan)}
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Dispatch Work Order
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground shrink-0 border border-white/[0.08]"
                        onClick={() => handleToggleStatus(plan.id, plan.isActive)}
                      >
                        {plan.isActive ? (
                          <>
                            <Pause className="h-3.5 w-3.5 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 mr-1 text-emerald-400" />
                            Resume
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Generate Work Order Modal */}
      {generatingPlan && (
        <Dialog open={!!generatingPlan} onOpenChange={(open) => !open && setGeneratingPlan(null)}>
          <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[480px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight flex items-center gap-2">
                <Wrench className="h-5 w-5 text-emerald-400" />
                Dispatch Preventive Work Order
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                Convert &ldquo;{generatingPlan.title}&rdquo; for equipment {generatingPlan.asset?.name} into an active
                work order.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleGenerateWorkOrder} className="space-y-4 pt-2">
              {error && (
                <div className="p-3 text-xs sm:text-sm rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  {error}
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md text-xs space-y-1.5">
                <p>
                  <span className="font-semibold text-foreground">Target Asset: </span>
                  <span className="text-muted-foreground">{generatingPlan.asset?.name}</span>{" "}
                  <span className="font-mono text-emerald-400">({generatingPlan.asset?.assetCode})</span>
                </p>
                <p>
                  <span className="font-semibold text-foreground">Schedule Cycle: </span>
                  <span className="text-muted-foreground">Advances by {generatingPlan.frequencyDays} days automatically upon creation.</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="technicianId" className="text-xs font-medium text-foreground/90">Assign Technician (Optional)</Label>
                <Select name="technicianId" defaultValue="unassigned">
                  <SelectTrigger id="technicianId" disabled={isSubmitting} className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select technician" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="unassigned" className="text-xs text-muted-foreground italic focus:bg-emerald-500/10 focus:text-emerald-400">Unassigned (Place in Backlog)</SelectItem>
                    {technicians.map((t) => (
                      <SelectItem key={t.id} value={t.id} className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">
                        {t.firstName || ""} {t.lastName || ""} ({t.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-3 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGeneratingPlan(null)}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Dispatch Work Order
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}