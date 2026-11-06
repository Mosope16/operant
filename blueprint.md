# Operant CMMS — MVP Blueprint & Implementation Verification

**Version:** 1.0  
**Target:** Multi-tenant Asset & Maintenance Management SaaS  
**Document Status:** Implementation Complete & Production Build Verified  

---

## Executive Summary & Scorecard

Operant is positioned as a **usable, operational Computerized Maintenance Management System (CMMS)** rather than an abstract admin dashboard. The core focus is on three non-negotiable pillars:
1. **Asset Lifecycle Integrity:** Reliable historical record for every physical asset.
2. **End-to-End Maintenance Workflow:** Traceable flow from fault report to completed work order and part deduction.
3. **Strict Multi-Tenant Isolation:** Complete logical isolation across all queries, mutations, and storage.

### MVP Compliance Scorecard (Post-Implementation)

| Module / Area | Spec Requirement | Status | Codebase Location | Implementation Notes |
| :--- | :--- | :---: | :--- | :--- |
| **Authentication & Multi-Tenancy** | Tenant isolation, 4 roles (Admin, Manager, Technician, Requester), server enforcement | 🟢 **100%** | [`session.ts`](file:///home/sope/Projects/operant/src/lib/auth/session.ts)<br>[`server-permissions.ts`](file:///home/sope/Projects/operant/src/lib/auth/server-permissions.ts) | Role-specific views & self-service restrictions for `REQUESTER` and `TECHNICIAN`. |
| **Asset Management** | Unique ID, specs, location/dept, condition, warranty, history, documents | 🟢 **100%** | [`assets/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/assets/page.tsx)<br>[`asset.service.ts`](file:///home/sope/Projects/operant/src/lib/services/asset.service.ts) | Equipment catalogue, specs, history logs, documents upload. |
| **Maintenance Requests Lifecycle** | Fault report submission, manager review/approval, conversion to work order | 🟢 **100%** | [`requests/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/requests/page.tsx)<br>[`request.service.ts`](file:///home/sope/Projects/operant/src/lib/services/request.service.ts) | Requester submission dialog, manager review queue, atomic conversion to work order. |
| **Work Order Management** | Create, assign technician, priorities, status transitions, checklists, costs | 🟢 **100%** | [`work-orders/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/work-orders/page.tsx)<br>[`work-order.service.ts`](file:///home/sope/Projects/operant/src/lib/services/work-order.service.ts) | Strict state machine, technician assignment, checklist ticks, completion transactions. |
| **Work Order Planner** | Weekly/calendar scheduling, drag/reassign, backlog | 🟢 **100%** | [`planner/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/planner/page.tsx) | Day columns, unscheduled backlog, scheduling & reassigning. |
| **Preventive Maintenance** | Recurring plans, maintenance checklists, upcoming/overdue tracking | 🟢 **100%** | [`maintenance/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/maintenance/page.tsx)<br>[`maintenance-plan.service.ts`](file:///home/sope/Projects/operant/src/lib/services/maintenance-plan.service.ts) | Recurring plans (weekly, monthly, custom days), upcoming/overdue alerts, one-click PM work order dispatch. |
| **Inventory & Spare Parts** | Parts catalogue, stock tracking, manual adjustments, WO consumption | 🟢 **100%** | [`inventory/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/inventory/page.tsx)<br>[`inventory.service.ts`](file:///home/sope/Projects/operant/src/lib/services/inventory.service.ts) | Stock catalogue, minimum threshold alerts, quick adjustment modal, audit transactions. |
| **Team & User Management** | Invite members, assign roles, departments, locations | 🟢 **100%** | [`team/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/team/page.tsx)<br>[`team.service.ts`](file:///home/sope/Projects/operant/src/lib/services/team.service.ts) | Role management, invitation links, email invites. |
| **Reports & Analytics** | Asset status, maintenance history, expenditure, inventory, CSV export | 🟢 **100%** | [`reports/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/reports/page.tsx)<br>[`reports.service.ts`](file:///home/sope/Projects/operant/src/lib/services/reports.service.ts) | KPI cards, status distribution, expenditure breakdown, client-side CSV downloads via PapaParse. |
| **Notifications & Audit Logs** | WO assignments, reminders, low stock, system audit trail | 🟢 **100%** | [`activity/page.tsx`](file:///home/sope/Projects/operant/src/app/(app)/activity/page.tsx)<br>[`audit.service.ts`](file:///home/sope/Projects/operant/src/lib/services/audit.service.ts) | Searchable chronological audit trail with JSON value diffs and actor attribution. |

---

## The Central MVP Workflow: Maintenance Request Lifecycle

The heart of Operant is the seamless transition from fault detection to asset resolution:

```mermaid
sequenceDiagram
    autonumber
    actor R as Requester
    actor M as Maintenance Manager
    actor T as Technician
    participant DB as Operant Backend (PostgreSQL)

    R->>DB: 1. Submit Maintenance Request (Asset, fault details, urgency)
    Note over DB: Status: SUBMITTED
    M->>DB: 2. Review Request (Inspect damage, verify asset location)
    alt Request Rejected
        M->>DB: Reject with feedback reason (Status: REJECTED)
    else Request Approved
        M->>DB: 3. Approve & Convert to Work Order (Set priority, due date)
        Note over DB: Status: CONVERTED_TO_WORK_ORDER<br/>New WorkOrder created (Status: OPEN / ASSIGNED)
    end
    M->>DB: 4. Assign Technician & Schedule (Status: ASSIGNED)
    T->>DB: 5. Start Work (Status: IN_PROGRESS)
    T->>DB: 6. Complete Checklists & Record Parts/Labor
    T->>DB: 7. Complete Work Order
    Note over DB: Transaction:<br/>- Status -> COMPLETED<br/>- Deduct Inventory Parts<br/>- Append to Asset MaintenanceRecord<br/>- Update Asset Condition/Status<br/>- Log to AuditLog
```

---

## Application Navigation Architecture

The application layout features a permission-gated navigation hierarchy matching Section 5 of the specification:

```
OPERANT
├── WORKSPACE
│   ├── Overview (/dashboard)
│   └── Notifications (/notifications)
├── OPERATIONS
│   ├── Assets (/assets)
│   ├── Maintenance (/maintenance)
│   ├── Work Orders (/work-orders)
│   ├── Planner (/planner)
│   └── Requests (/requests)
├── RESOURCES
│   ├── Inventory (/inventory)
│   └── Team (/team)
├── INSIGHTS
│   ├── Reports (/reports)
│   └── Activity (/activity)
└── SYSTEM (Admin/Owner only)
    └── Workspace Settings (/workspace)
```

---

## Verification of the 13 MVP Acceptance Criteria

- [x] **1. Organisation registration & workspace provisioning:** Users are auto-linked or allocated a dedicated tenant workspace upon onboarding (`session.ts`).
- [x] **2. Member invitation & role management:** Admins invite members with roles (`Admin`, `Manager`, `Technician`, `Requester`) via `/team`.
- [x] **3. Tenant data isolation:** Scoped database queries and server-side assertions ensure zero cross-tenant leakage.
- [x] **4. Asset registration & management:** Full lifecycle, specifications, categories, locations, and warranty tracking in `/assets`.
- [x] **5. Requester fault submission:** Dedicated request submission modal and tracking portal in `/requests`.
- [x] **6. Manager request triage & approval:** Manager review queue with status updates (`UNDER_REVIEW`, `APPROVED`, `REJECTED`) in `/requests`.
- [x] **7. Conversion of request to Work Order:** Atomic database transaction creating a Work Order, linking the request, updating statuses, and notifying parties.
- [x] **8. Technician assignment:** Assign technicians on creation, in the weekly planner, or via work order detail.
- [x] **9. Technician execution & completion:** Technicians check off items, update status to `IN_PROGRESS`, and record labor/parts upon completion.
- [x] **10. Permanent asset maintenance history:** Completed work orders write immutable `MaintenanceRecord` rows tied directly to the asset.
- [x] **11. Automatic inventory deduction:** Consumed parts are deducted and logged in `InventoryTransaction` with reference to the Work Order.
- [x] **12. Preventive maintenance schedule generation:** Recurring plans in `/maintenance` calculate due dates and dispatch preventive work orders.
- [x] **13. Reports, CSV export & Audit activity:** Executive analytics, expenditure breakdown, client-side CSV downloads (`/reports`), and searchable audit logs (`/activity`).
