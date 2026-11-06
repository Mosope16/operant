"use client";

import { useState, useMemo } from "react";
import { CreatePlanDialog } from "./CreatePlanDialog";
import { MaintenancePlanBadge } from "./MaintenancePlanBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarClock, AlertCircle, Clock, CheckCircle2, Search, Play, Pause, Wrench, Loader2, ArrowRight } from "lucide-react";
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
          <h1 className="text-3xl font-bold tracking-tight">Preventive Maintenance</h1>
          <p className="text-muted-foreground mt-1">
            Schedule recurring maintenance intervals, monitor upcoming servicing deadlines, and generate preventive work orders.
          </p>
        </div>
        {canManage && <CreatePlanDialog assets={assets} />}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Active PM Plans</CardTitle>
            <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold">{stats.activePlans}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Recurring schedules</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Due in 7 Days</CardTitle>
            <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-amber-500">{stats.dueSoonCount}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Upcoming this week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Overdue Plans</CardTitle>
            <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-rose-500">{stats.overdueCount}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Immediate action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3.5 sm:p-5 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">PM Compliance</CardTitle>
            <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-500 shrink-0" />
          </CardHeader>
          <CardContent className="p-3.5 sm:p-5 pt-0">
            <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.complianceRate}%
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">Equipment on schedule</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-start md:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="flex overflow-x-auto no-scrollbar w-full md:w-auto p-1 gap-1 justify-start">
            <TabsTrigger value="all" className="shrink-0 text-xs sm:text-sm">Active ({stats.activePlans})</TabsTrigger>
            <TabsTrigger value="due-soon" className="shrink-0 gap-1.5 text-xs sm:text-sm">
              Due Soon
              {stats.dueSoonCount > 0 && (
                <span className="rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 px-1.5 py-0.2 text-[10px] font-semibold">
                  {stats.dueSoonCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="shrink-0 gap-1.5 text-xs sm:text-sm">
              Overdue
              {stats.overdueCount > 0 && (
                <span className="rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-400 px-1.5 py-0.2 text-[10px] font-semibold">
                  {stats.overdueCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="paused" className="shrink-0 text-xs sm:text-sm">Paused</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search plans by title or asset..."
            className="pl-8 h-9 text-xs sm:text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Plans Table */}
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        {filteredPlans.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <CalendarClock className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <h3 className="text-base font-semibold">No maintenance plans found</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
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
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[140px]">Status</TableHead>
                    <TableHead className="min-w-[220px]">Plan Title & Scope</TableHead>
                    <TableHead className="min-w-[180px]">Target Equipment</TableHead>
                    <TableHead className="w-[120px]">Recurring Cycle</TableHead>
                    <TableHead className="w-[130px]">Next Due Date</TableHead>
                    <TableHead className="w-[130px]">Last Serviced</TableHead>
                    <TableHead className="text-right w-[180px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPlans.map((plan) => (
                    <TableRow key={plan.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell>
                        <MaintenancePlanBadge
                          isActive={plan.isActive}
                          isOverdue={plan.isOverdue}
                          isDueSoon={plan.isDueSoon}
                          daysUntilDue={plan.daysUntilDue}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-sm text-foreground">{plan.title}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Preventive Maintenance Routine
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-xs text-foreground">{plan.asset?.name}</div>
                        <div className="text-xs font-mono text-muted-foreground">{plan.asset?.assetCode}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-medium">
                        Every {plan.frequencyDays} days
                      </TableCell>
                      <TableCell className="text-xs font-medium text-foreground">
                        {new Date(plan.nextDueDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {plan.lastPerformedAt ? new Date(plan.lastPerformedAt).toLocaleDateString() : "Never"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManage && plan.isActive && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 text-xs"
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
                              className="h-8 px-2 text-muted-foreground hover:text-foreground"
                              onClick={() => handleToggleStatus(plan.id, plan.isActive)}
                              title={plan.isActive ? "Pause Plan" : "Resume Plan"}
                            >
                              {plan.isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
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
            <div className="flex flex-col divide-y divide-border/60 md:hidden">
              {filteredPlans.map((plan) => (
                <div key={plan.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <MaintenancePlanBadge
                      isActive={plan.isActive}
                      isOverdue={plan.isOverdue}
                      isDueSoon={plan.isDueSoon}
                      daysUntilDue={plan.daysUntilDue}
                    />
                    <span className="text-xs text-muted-foreground font-medium">
                      Every {plan.frequencyDays} days
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-foreground leading-snug">{plan.title}</h4>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{plan.asset?.name}</span>
                      <span>•</span>
                      <span className="font-mono">{plan.asset?.assetCode}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40 text-xs">
                    <div>
                      <span className="text-[10px] uppercase text-muted-foreground font-medium block">Next Due</span>
                      <span className={plan.isOverdue ? "text-rose-500 font-semibold" : "text-foreground font-medium"}>
                        {new Date(plan.nextDueDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase text-muted-foreground font-medium block">Last Serviced</span>
                      <span className="text-muted-foreground">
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
                          className="flex-1 h-8 text-xs gap-1.5 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 justify-center"
                          onClick={() => setGeneratingPlan(plan)}
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Dispatch Work Order
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground shrink-0 border"
                        onClick={() => handleToggleStatus(plan.id, plan.isActive)}
                      >
                        {plan.isActive ? (
                          <>
                            <Pause className="h-3.5 w-3.5 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 mr-1" />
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
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-emerald-500" />
                Dispatch Preventive Work Order
              </DialogTitle>
              <DialogDescription>
                Convert &ldquo;{generatingPlan.title}&rdquo; for equipment {generatingPlan.asset?.name} into an active
                work order.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleGenerateWorkOrder} className="space-y-4 pt-2">
              {error && (
                <div className="p-3 text-sm rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div className="p-3 bg-muted/40 rounded-lg text-sm border space-y-1">
                <p>
                  <span className="font-semibold">Target Asset: </span>
                  {generatingPlan.asset?.name} ({generatingPlan.asset?.assetCode})
                </p>
                <p>
                  <span className="font-semibold">Schedule: </span>
                  Next due date will automatically advance by {generatingPlan.frequencyDays} days upon creation.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="technicianId">Assign Technician (Optional)</Label>
                <Select name="technicianId" defaultValue="unassigned">
                  <SelectTrigger id="technicianId" disabled={isSubmitting}>
                    <SelectValue placeholder="Select technician" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned (Place in Backlog)</SelectItem>
                    {technicians.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.firstName || ""} {t.lastName || ""} ({t.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGeneratingPlan(null)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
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

