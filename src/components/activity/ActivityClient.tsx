"use client";

import React, { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Activity, ShieldCheck, ChevronDown, ChevronRight, User } from "lucide-react";

interface ActivityClientProps {
  initialLogs: any[];
  total: number;
}

export function ActivityClient({ initialLogs }: ActivityClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredLogs = useMemo(() => {
    return initialLogs.filter((log) => {
      if (entityFilter !== "ALL" && log.entity !== entityFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesAction = log.action.toLowerCase().includes(q);
        const matchesEntity = log.entity.toLowerCase().includes(q);
        const matchesEntityId = log.entityId.toLowerCase().includes(q);
        const matchesUser =
          log.user?.firstName?.toLowerCase().includes(q) ||
          log.user?.lastName?.toLowerCase().includes(q) ||
          log.user?.email?.toLowerCase().includes(q);
        return matchesAction || matchesEntity || matchesEntityId || matchesUser;
      }

      return true;
    });
  }, [initialLogs, entityFilter, searchQuery]);

  function formatActionLabel(action: string) {
    switch (action) {
      case "CREATE_REQUEST":
        return <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-mono text-[11px] rounded-full">Request Created</Badge>;
      case "CONVERT_REQUEST_TO_WORK_ORDER":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">Converted to WO</Badge>;
      case "UPDATE_REQUEST_STATUS":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-mono text-[11px] rounded-full">Request Updated</Badge>;
      case "STATUS_CHANGE":
        return <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-mono text-[11px] rounded-full">Status Changed</Badge>;
      case "ASSIGN":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">Technician Assigned</Badge>;
      case "UNASSIGN":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-mono text-[11px] rounded-full">Technician Unassigned</Badge>;
      case "COMPLETE":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">WO Completed</Badge>;
      case "RESCHEDULE":
        return <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-mono text-[11px] rounded-full">Rescheduled</Badge>;
      case "CREATE_INVENTORY_ITEM":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">Part Registered</Badge>;
      case "ADJUST_STOCK":
        return <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-mono text-[11px] rounded-full">Stock Adjusted</Badge>;
      case "CREATE_MAINTENANCE_PLAN":
        return <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-mono text-[11px] rounded-full">Plan Created</Badge>;
      case "GENERATE_PM_WORK_ORDER":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">PM Dispatched</Badge>;
      case "INVITE_MEMBER":
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-mono text-[11px] rounded-full">Member Invited</Badge>;
      case "ACCEPT_INVITATION":
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono text-[11px] rounded-full">Invite Accepted</Badge>;
      default:
        return <Badge variant="outline" className="font-mono text-[11px] rounded-full border-white/[0.08] text-muted-foreground">{action}</Badge>;
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Activity & Audit Logs</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
            Immutable system audit trail tracking all work order transitions, stock adjustments, assignments, and approvals.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full backdrop-blur-md self-start sm:self-auto">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Tenant Isolated &bull; Compliance Ready</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search action, actor, entity ID..."
            className="pl-8 h-9 bg-background/50 border-white/[0.08] focus:border-emerald-500/50 text-xs"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="h-9 px-3 py-1 bg-background/50 border border-white/[0.08] rounded-lg text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/50 w-full sm:w-auto"
        >
          <option value="ALL">All Entities</option>
          <option value="WORK_ORDER">Work Orders</option>
          <option value="MAINTENANCE_REQUEST">Maintenance Requests</option>
          <option value="INVENTORY_ITEM">Inventory & Spares</option>
          <option value="MAINTENANCE_PLAN">Preventive Plans</option>
          <option value="ASSET">Assets</option>
          <option value="USER">Users & Invites</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-card/40 backdrop-blur-md shadow-xl overflow-hidden relative">
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent pointer-events-none" />
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Activity className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <h3 className="text-base font-semibold text-foreground">No audit entries found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              {searchQuery || entityFilter !== "ALL"
                ? "No audit records match your current filter parameters."
                : "No system activities have been logged yet."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/[0.08] hover:bg-transparent">
                    <TableHead className="w-[180px] text-xs uppercase tracking-wider text-muted-foreground font-mono">Timestamp</TableHead>
                    <TableHead className="w-[180px] text-xs uppercase tracking-wider text-muted-foreground font-mono">Action</TableHead>
                    <TableHead className="w-[160px] text-xs uppercase tracking-wider text-muted-foreground font-mono">Entity</TableHead>
                    <TableHead className="min-w-[180px] text-xs uppercase tracking-wider text-muted-foreground font-mono">Actor / User</TableHead>
                    <TableHead className="min-w-[180px] text-xs uppercase tracking-wider text-muted-foreground font-mono">Target Record ID</TableHead>
                    <TableHead className="w-[80px] text-right text-xs uppercase tracking-wider text-muted-foreground font-mono">Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-white/[0.06]">
                  {filteredLogs.map((log) => {
                    const isExpanded = !!expandedRows[log.id];
                    return (
                      <React.Fragment key={log.id}>
                        <TableRow
                          className="hover:bg-emerald-500/[0.03] transition-colors cursor-pointer border-white/[0.06]"
                          onClick={() => toggleExpand(log.id)}
                        >
                          <TableCell className="text-xs text-muted-foreground font-mono">
                            {new Date(log.createdAt).toLocaleString()}
                          </TableCell>
                          <TableCell>{formatActionLabel(log.action)}</TableCell>
                          <TableCell>
                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-muted-foreground">
                              {log.entity}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                              <User className="h-3 w-3 text-muted-foreground" />
                              {log.user ? `${log.user.firstName || ""} ${log.user.lastName || ""}`.trim() : "System Action"}
                            </div>
                            {log.user?.email && (
                              <div className="text-[11px] text-muted-foreground font-mono">{log.user.email}</div>
                            )}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {log.entityId}
                          </TableCell>
                          <TableCell className="text-right">
                            <button
                              type="button"
                              className="p-1 text-muted-foreground hover:text-foreground inline-flex items-center"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </button>
                          </TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow className="bg-white/[0.02] border-white/[0.06]">
                            <TableCell colSpan={6} className="p-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                                {log.previousValue && (
                                  <div className="p-3 rounded-xl bg-background/50 border border-white/[0.08]">
                                    <p className="font-semibold text-muted-foreground mb-1 text-[11px] uppercase tracking-wider">Previous Value:</p>
                                    <pre className="whitespace-pre-wrap text-foreground overflow-x-auto text-[11px]">
                                      {log.previousValue}
                                    </pre>
                                  </div>
                                )}
                                {log.newValue && (
                                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                                    <p className="font-semibold text-emerald-400 mb-1 text-[11px] uppercase tracking-wider">
                                      New / Recorded Value:
                                    </p>
                                    <pre className="whitespace-pre-wrap text-foreground overflow-x-auto text-[11px]">
                                      {log.newValue}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="flex flex-col divide-y divide-white/[0.06] md:hidden">
              {filteredLogs.map((log) => {
                const isExpanded = !!expandedRows[log.id];
                return (
                  <div
                    key={log.id}
                    className="p-3.5 space-y-2.5 cursor-pointer hover:bg-emerald-500/[0.02] transition-colors"
                    onClick={() => toggleExpand(log.id)}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {formatActionLabel(log.action)}
                      <span className="text-[11px] text-muted-foreground font-mono">
                        {new Date(log.createdAt).toLocaleDateString()} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.08]">
                          {log.entity}
                        </span>
                        <span className="font-mono text-[11px] truncate max-w-[120px]">
                          {log.entityId}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-foreground font-medium shrink-0">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span>{log.user ? `${log.user.firstName || ""} ${log.user.lastName || ""}`.trim() : "System"}</span>
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 ml-1 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 border-t border-white/[0.06] space-y-2 text-xs font-mono">
                        {log.previousValue && (
                          <div className="p-2.5 rounded-xl bg-background/50 border border-white/[0.08]">
                            <p className="font-semibold text-muted-foreground mb-1 text-[11px] uppercase tracking-wider">Previous Value:</p>
                            <pre className="whitespace-pre-wrap text-foreground overflow-x-auto text-[11px]">
                              {log.previousValue}
                            </pre>
                          </div>
                        )}
                        {log.newValue && (
                          <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                            <p className="font-semibold text-emerald-400 mb-1 text-[11px] uppercase tracking-wider">
                              New / Recorded Value:
                            </p>
                            <pre className="whitespace-pre-wrap text-foreground overflow-x-auto text-[11px]">
                              {log.newValue}
                            </pre>
                          </div>
                        )}
                        {!log.previousValue && !log.newValue && (
                          <p className="text-[11px] text-muted-foreground italic">No state diff recorded for this operation.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

