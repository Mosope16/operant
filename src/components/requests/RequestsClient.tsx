"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CreateRequestDialog } from "./CreateRequestDialog";
import { ConvertRequestModal } from "./ConvertRequestModal";
import { RequestStatusBadge, RequestPriorityBadge } from "./RequestStatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, AlertCircle, Wrench, ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UserRole } from "@prisma/client";

interface RequestsClientProps {
  initialRequests: any[];
  assets: Array<{ id: string; name: string; assetCode: string }>;
  technicians: Array<{ id: string; firstName: string | null; lastName: string | null; email: string }>;
  currentUserRole: UserRole;
  currentUserId: string;
}

export function RequestsClient({
  initialRequests,
  assets,
  technicians,
  currentUserRole,
  currentUserId,
}: RequestsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isNewAction = searchParams.get("action") === "new";
  const [isCreateOpen, setIsCreateOpen] = useState(isNewAction);
  const [activeTab, setActiveTab] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  const [prevParams, setPrevParams] = useState(searchParams.toString());
  const currentParamsStr = searchParams.toString();
  if (prevParams !== currentParamsStr) {
    setPrevParams(currentParamsStr);
    if (searchParams.get("action") === "new") {
      setIsCreateOpen(true);
    }
  }

  const handleCreateOpenChange = (open: boolean) => {
    setIsCreateOpen(open);
    if (!open && searchParams.get("action") === "new") {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("action");
      router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ""}`);
    }
  };

  const canManage = ["OWNER", "ADMIN", "MANAGER"].includes(currentUserRole);

  const stats = useMemo(() => {
    return {
      all: initialRequests.length,
      pending: initialRequests.filter((r) => ["SUBMITTED", "UNDER_REVIEW"].includes(r.status)).length,
      approved: initialRequests.filter((r) => r.status === "APPROVED").length,
      converted: initialRequests.filter((r) => r.status === "CONVERTED_TO_WORK_ORDER").length,
      rejected: initialRequests.filter((r) => r.status === "REJECTED").length,
    };
  }, [initialRequests]);

  const filteredRequests = useMemo(() => {
    return initialRequests.filter((req) => {
      // Tab filter
      if (activeTab === "pending" && !["SUBMITTED", "UNDER_REVIEW"].includes(req.status)) {
        return false;
      }
      if (activeTab === "approved" && req.status !== "APPROVED") {
        return false;
      }
      if (activeTab === "converted" && req.status !== "CONVERTED_TO_WORK_ORDER") {
        return false;
      }
      if (activeTab === "rejected" && req.status !== "REJECTED") {
        return false;
      }

      // Priority filter
      if (priorityFilter !== "ALL" && req.priority !== priorityFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = req.title.toLowerCase().includes(query);
        const matchesProblem = req.problem.toLowerCase().includes(query);
        const matchesAsset = req.asset?.name?.toLowerCase().includes(query) || req.asset?.assetCode?.toLowerCase().includes(query);
        const matchesLocation = req.location?.toLowerCase().includes(query);
        const matchesRequester = req.requester?.firstName?.toLowerCase().includes(query) || req.requester?.lastName?.toLowerCase().includes(query);
        return matchesTitle || matchesProblem || matchesAsset || matchesLocation || matchesRequester;
      }

      return true;
    });
  }, [initialRequests, activeTab, priorityFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Maintenance Requests</h1>
            <span className="hidden sm:inline-flex items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
              FAULT TRIAGE
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            {canManage
              ? "Triage fault reports, verify equipment issues, and convert approved requests into active work orders."
              : "Report equipment faults and track the status of your submitted maintenance requests."}
          </p>
        </div>
        <CreateRequestDialog assets={assets} isOpen={isCreateOpen} onOpenChange={handleCreateOpenChange} />
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col md:flex-row gap-3 sm:gap-4 items-start md:items-center justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="flex overflow-x-auto no-scrollbar w-full md:w-auto p-1 gap-1 justify-start bg-white/[0.04] rounded-xl border border-white/[0.06] backdrop-blur-sm">
            <TabsTrigger value="pending" className="gap-1.5 shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">
              Pending
              <span className="rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.2 text-[10px] font-mono font-semibold">
                {stats.pending}
              </span>
            </TabsTrigger>
            <TabsTrigger value="all" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">All ({stats.all})</TabsTrigger>
            <TabsTrigger value="approved" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">Approved ({stats.approved})</TabsTrigger>
            <TabsTrigger value="converted" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">Converted ({stats.converted})</TabsTrigger>
            <TabsTrigger value="rejected" className="shrink-0 text-xs sm:text-sm data-[state=active]:bg-card data-[state=active]:text-emerald-400 data-[state=active]:shadow-sm">Rejected ({stats.rejected})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
            <Input
              placeholder="Search requests..."
              className="pl-9 h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 px-3 py-1 bg-card/40 border border-white/[0.08] rounded-lg text-xs text-foreground focus:outline-none focus:border-emerald-500/50 backdrop-blur-sm shrink-0"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
      </div>

      {/* Requests Table */}
      <div className="rounded-xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-md overflow-hidden">
        {filteredRequests.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground/40 mb-3" />
            <h3 className="text-sm sm:text-base font-semibold text-foreground">No maintenance requests found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              {searchQuery || priorityFilter !== "ALL"
                ? "No requests match your current filters. Try resetting search or priority filters."
                : activeTab === "pending"
                ? "All clear! There are no pending maintenance requests requiring triage."
                : "No requests in this category yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/[0.02] border-b border-white/[0.08]">
                  <TableRow className="hover:bg-transparent border-none">
                    <TableHead className="w-[130px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Status</TableHead>
                    <TableHead className="w-[100px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Priority</TableHead>
                    <TableHead className="min-w-[220px] text-muted-foreground font-semibold text-[11px] uppercase">Issue / Problem</TableHead>
                    <TableHead className="min-w-[160px] text-muted-foreground font-semibold text-[11px] uppercase">Equipment / Location</TableHead>
                    <TableHead className="w-[160px] text-muted-foreground font-semibold text-[11px] uppercase">Requester</TableHead>
                    <TableHead className="w-[120px] text-muted-foreground font-semibold text-[11px] uppercase font-mono">Date</TableHead>
                    <TableHead className="text-right w-[140px] text-muted-foreground font-semibold text-[11px] uppercase">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((req) => (
                    <TableRow
                      key={req.id}
                      className="border-b border-white/[0.05] hover:bg-emerald-500/[0.03] transition-colors cursor-pointer group"
                      onClick={() => setSelectedRequest(req)}
                    >
                      <TableCell>
                        <RequestStatusBadge status={req.status} />
                      </TableCell>
                      <TableCell>
                        <RequestPriorityBadge priority={req.priority} />
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-foreground text-xs sm:text-sm group-hover:text-emerald-300 transition-colors">{req.title}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{req.problem}</div>
                      </TableCell>
                      <TableCell>
                        {req.asset ? (
                          <div>
                            <span className="font-medium text-foreground text-xs">{req.asset.name}</span>
                            <span className="text-[11px] font-mono text-emerald-400 block">{req.asset.assetCode}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">
                            {req.location || "General Facility"}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-foreground">
                          {req.requester?.firstName || "Unknown"} {req.requester?.lastName || ""}
                        </div>
                        <div className="text-[11px] text-muted-foreground line-clamp-1">{req.requester?.email}</div>
                      </TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          {req.status === "CONVERTED_TO_WORK_ORDER" && req.workOrder ? (
                            <Link
                              href={`/work-orders/${req.workOrder.id}`}
                              className={cn(
                                buttonVariants({ variant: "ghost", size: "sm" }),
                                "h-8 px-2 font-mono text-xs text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                              )}
                            >
                              {req.workOrder.workOrderNumber} <ArrowRight className="h-3 w-3 ml-1" />
                            </Link>
                          ) : canManage ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs bg-card/60"
                              onClick={() => setSelectedRequest(req)}
                            >
                              <Wrench className="h-3.5 w-3.5" />
                              Review
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                              onClick={() => setSelectedRequest(req)}
                            >
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              Details
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Cards View */}
            <div className="flex flex-col divide-y divide-white/[0.06] md:hidden">
              {filteredRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 space-y-3 hover:bg-white/[0.02] transition-colors active:bg-white/[0.04] cursor-pointer"
                  onClick={() => setSelectedRequest(req)}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <RequestStatusBadge status={req.status} />
                      <RequestPriorityBadge priority={req.priority} />
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-semibold text-xs sm:text-sm text-foreground leading-snug">{req.title}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                      {req.problem}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground border-t border-white/[0.06] gap-2">
                    <div className="truncate max-w-[60%]">
                      {req.asset ? (
                        <span className="font-medium text-foreground">{req.asset.name}</span>
                      ) : (
                        <span>{req.location || "General Facility"}</span>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      {req.requester?.firstName || "Unknown"}
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                    {req.status === "CONVERTED_TO_WORK_ORDER" && req.workOrder ? (
                      <Link
                        href={`/work-orders/${req.workOrder.id}`}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "sm" }),
                          "w-full h-8 text-xs font-mono text-cyan-400 border-cyan-500/30 bg-cyan-500/10 justify-center"
                        )}
                      >
                        View {req.workOrder.workOrderNumber} <ArrowRight className="h-3 w-3 ml-1.5" />
                      </Link>
                    ) : canManage ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-8 text-xs gap-1.5 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 justify-center bg-card/60"
                        onClick={() => setSelectedRequest(req)}
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        Review & Triage
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-8 text-xs justify-center border-white/[0.08] bg-card/60"
                        onClick={() => setSelectedRequest(req)}
                      >
                        <Eye className="h-3.5 w-3.5 mr-1.5" />
                        View Details
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Review & Conversion Modal */}
      <ConvertRequestModal
        request={selectedRequest}
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        assets={assets}
        technicians={technicians}
        canManage={canManage}
      />
    </div>
  );
}