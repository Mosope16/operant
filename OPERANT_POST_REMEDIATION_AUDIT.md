# OPERANT: POST-REMEDIATION SECURITY & PRODUCTION READINESS AUDIT

**Audit Date:** November 9, 2026  
**Auditor:** Independent Application Security Engineer & Backend Architect  
**Codebase:** Operant CMMS (`asset_core_v2`)  
**Deployment Target:** Next.js 16 (App Router / Turbopack), Neon Postgres (Serverless PostgreSQL), Neon Auth / Better Auth, Vercel Blob  
**Report Type:** Independent Post-Remediation Verification & Architecture Review  

---

## 1. Executive Summary

An independent, read-only security and production-readiness audit was conducted on **Operant CMMS** following the completion of four remediation phases (Phases 1 through 4) designed to address findings from the initial production-readiness audit (`OPERANT_PRODUCTION_READINESS_AUDIT.md`).

This audit did not assume that previous fixes were correct simply because code was altered or unit tests passed. Every security-critical boundary—including multi-tenant query isolation, authentication token lifecycles, role-based access control (RBAC), database transaction boundaries, input validation, and file upload pipelines—was independently inspected, traced, and evaluated against realistic enterprise CMMS threat models.

### Key Audit Conclusions

1. **Substantial Remediation Progress:**  
   The four remediation phases successfully eliminated the most severe structural vulnerabilities that originally blocked deployment. Specifically:
   - Direct cross-tenant data disclosures in dashboard KPIs, work order assignment lists, and asset registers were mitigated via explicit `tenantId` query filters.
   - Cross-tenant foreign key hijacking (attaching another tenant's equipment or technicians to local work orders) is now rejected with server-side validation.
   - Negative inventory balances and concurrent stock over-deductions are guarded by atomic conditional SQL updates (`updateMany` with `quantity: { gte: part.quantity }`).
   - The team invitation acceptance flow was repaired to create Neon Auth accounts and assign valid role permission arrays.
   - Server-side file signature (magic byte) inspection was introduced to prevent executable masquerading.

2. **Incomplete Architectural Defense-in-Depth:**  
   While individual query call sites were patched, certain foundational patterns were left only partially implemented:
   - `getTenantDb()` in `src/lib/db.ts` only registers 3 models (`Asset`, `WorkOrder`, `MaintenancePlan`) in its extension filter; 11 tenant-owned models remain excluded from automatic query interception.
   - Checklist manipulation (`toggleChecklistItem`) now verifies tenant ownership, but permits technicians to modify work orders assigned to others, and allows checklist toggling on closed (`COMPLETED` or `CANCELLED`) work orders.
   - Phase 4 added composite indexes to `prisma/schema.prisma`, but **no database migration SQL script was generated in `prisma/migrations/`**, resulting in schema drift where indexes will not be created on production databases without explicit migration deployment.
   - Session invalidation during user suspension still targets an unused legacy `Session` table rather than revoking tokens with the identity provider (mitigated only by application-level status checks).
   - Asset documents uploaded to Vercel Blob are configured with `access: 'public'`, meaning document URLs lack CDN-level access control.

### Current Production Release Verdict: **CONDITIONALLY READY**

Operant CMMS has eliminated all known **CRITICAL**-severity remote code execution, unauthenticated data exfiltration, and tenant-boundary hijacking vulnerabilities. However, the application is **CONDITIONALLY READY** rather than fully ready for general production traffic. Deployment is contingent upon executing the immediate remediation items detailed in Section 6: generating and deploying the missing database migration for composite indexes, expanding `getTenantDb()` model coverage, locking checklist modifications on completed work orders, and implementing rate limits on sensitive endpoints.

---

## 2. Original Finding Verification Matrix (Phases 1–4)

Each of the 20 findings from `OPERANT_PRODUCTION_READINESS_AUDIT.md` was independently evaluated against the current working tree.

| Original ID | Severity | Affected Component | Verified Status | Verification Evidence & Observations | Regression Tests | Remaining Weaknesses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **CRITICAL** | `src/lib/db.ts`<br>`dashboard.service.ts`<br>`(app)` pages | **PARTIALLY FIXED** | All dashboard and page queries (`requests`, `work-orders`, `planner`, `maintenance`) were refactored with explicit `where: { tenantId }` and lean projections. However, `modelsWithTenantId` in `src/lib/db.ts#L111` was only expanded to `["Asset", "WorkOrder", "MaintenancePlan"]`; 11 tenant models remain unintercepted. | `tests/phase1-remediation.test.ts` (Tests 1 & 2) | Defense-in-depth is incomplete. Any new query relying solely on `getTenantDb` without manual `tenantId` parameters executes globally. |
| **SEC-02** | **CRITICAL** | `actions/work-orders.ts`<br>`services/asset.service.ts`<br>`services/request.service.ts` | **FIXED** | Server actions `createWorkOrder`, `createAsset`, `createMaintenancePlan`, and `convertToWorkOrder` explicitly verify foreign keys (`assetId`, `technicianId`, `categoryId`, `locationId`) with `where: { id, tenantId }` before linking. | `tests/phase1-remediation.test.ts` (Tests 3 & 4) | None observed. All foreign-key relationships are validated server-side. |
| **SEC-03** | **CRITICAL** | `actions/checklists.ts` | **PARTIALLY FIXED** | `toggleChecklistItem` now requires `getSessionUser()`, blocks `REQUESTER` roles, and validates `where: { id: itemId, workOrder: { tenantId } }`. However, it does not check if the work order is assigned to the technician or if the work order is closed. | `tests/phase1-remediation.test.ts` (Tests 5 & 6) | Technicians can toggle items on unassigned work orders; checklist status can be altered on `COMPLETED` work orders. |
| **AUTH-01**| **CRITICAL** | `components/team/AcceptInviteClient.tsx`<br>`actions/team.ts`<br>`services/team.service.ts` | **FIXED** | `AcceptInviteClient.tsx` now calls Neon Auth `signUp.email()` / `signIn.email()` on client submission, then calls `acceptInvitationAction()` to verify token hashes, activate user records with permission templates, and set active tenant cookies. | `tests/phase3-remediation.test.ts` (Tests 9 & 10) | Requires external network connectivity to Neon Auth endpoints in production. |
| **AUTH-02**| **HIGH** | `actions/auth.ts` | **FIXED** | `provisionTenant` now invokes `getAuthSession()` and rejects requests unless `session.data.user.email.toLowerCase() === email`. Unauthenticated squatting is blocked. | `tests/phase3-remediation.test.ts` (Tests 1 & 2) | Idempotent check `where: { email }` prevents a user with existing memberships from self-provisioning a second workspace via this action. |
| **AUTH-03**| **HIGH** | `actions/team.ts`<br>`lib/auth/session.ts` | **PARTIALLY FIXED** | `getAuthenticatedUser()` checks `user.status === "ACTIVE"` on every authenticated request and redirects suspended users to `/signin?error=inactive`. However, `invalidateAllUserSessions` and `updateUserStatusAction` execute `prisma.session.deleteMany(...)` which targets an unused legacy table. | `tests/phase3-remediation.test.ts` (Tests 7 & 8) | Identity provider session cookies are not revoked at the provider layer; protection relies entirely on application-level status gating. |
| **AUTH-04**| **HIGH** | `lib/auth/session.ts`<br>`actions/workspace.ts`<br>`WorkspaceSwitcher.tsx` | **FIXED** | Introduced `operant_active_tenant` cookie resolution. `switchWorkspaceAction` strictly validates active user membership in the target tenant before updating cookies. `WorkspaceSwitcher` provides deterministic context switching. | `tests/phase3-remediation.test.ts` (Tests 4, 5, 6) | None observed. Context resolution is deterministic. |
| **RBAC-01**| **CRITICAL** | `actions/assets.ts`<br>`components/assets/` | **FIXED** | `createAsset`, `uploadAssetDocumentAction`, `deleteAssetDocumentAction`, and `bulkImportAssetsAction` enforce `hasPermission(user, "assets.manage")`. Action controls are conditionally hidden in `AssetsHeader.tsx`. | `tests/phase2-remediation.test.ts` (Test 1) | None. Enforced at both action and presentation layers. |
| **RBAC-02**| **HIGH** | `services/work-order.service.ts`<br>`actions/work-orders.ts` | **FIXED** | Work order assignment, unassignment, and rescheduling are restricted to `["OWNER", "ADMIN", "MANAGER"]`. `updateWorkOrderStatus` and `completeWorkOrder` restrict technicians to `workOrder.technicianId === user.id`. | `tests/phase2-remediation.test.ts` (Test 2) | None observed. Work order lifecycle conforms to blueprint specifications. |
| **RBAC-03**| **HIGH** | `lib/auth/session.ts`<br>`lib/auth/permissions.ts` | **FIXED** | Auto-joining users receive `ROLE_PERMISSION_TEMPLATES[role]`. `hasPermission` falls back to role templates when `permissions` array is empty. `ADMIN` roles inherit full administrative rights. | `tests/phase2-remediation.test.ts` (Test 3) | None observed. No infinite redirect loops. |
| **DATA-01**| **CRITICAL** | `services/work-order.service.ts`<br>`services/inventory.service.ts` | **PARTIALLY FIXED** | `completeWorkOrder` and `adjustStock` use atomic conditional decrements (`updateMany` with `quantity: { gte: deduction }`). Race conditions and negative balances are prevented in application logic. However, the recommended PostgreSQL check constraint `CHECK (quantity >= 0)` was not migrated. | `tests/phase2-remediation.test.ts` (Test 4) | Lack of database-level constraint allows negative quantities if records are altered via raw SQL or external migrations. |
| **DATA-02**| **HIGH** | `services/request.service.ts` | **FIXED** | `convertToWorkOrder` rejects `request.status === "REJECTED"` or `"CLOSED"`. Status is updated inside `$transaction` with atomic `updateMany` matching `status: { in: ["SUBMITTED", "UNDER_REVIEW", "APPROVED"] }` to prevent concurrent conversion. | `tests/phase2-remediation.test.ts` (Test 5) | None observed. |
| **DATA-03**| **HIGH** | `services/maintenance-plan.service.ts` | **FIXED** | `generateWorkOrderFromPlan` validates `plan.isActive`, checks for existing open work orders on the asset, and advances `nextDueDate` using atomic `updateMany` matching `nextDueDate: plan.nextDueDate`. | `tests/phase2-remediation.test.ts` (Test 6) | None observed. Duplicate generations and schedule leaps are prevented. |
| **FILE-01**| **HIGH** | `actions/assets.ts`<br>`lib/validation/files.ts` | **FIXED** | `validateFileMagicBytes` inspects buffer headers, rejecting Windows PE (`MZ`), Linux ELF, macOS Mach-O, and shell scripts (`#!`). Verifies authentic signatures for PDF, JPEG, PNG, WebP, and Office OpenXML formats. | `tests/phase4-remediation.test.ts` (Tests 1, 2, 3) | None. Validates binary payload before streaming to storage. |
| **FILE-02**| **HIGH** | `actions/assets.ts` | **FIXED** | `deleteAssetDocumentAction` queries `db.assetDocument.findFirst({ where: { id: documentId, asset: { tenantId } } })` and uses the verified stored `documentUrl` rather than client-supplied strings. | `tests/phase2-remediation.test.ts` | Arbitrary blob URL deletion is blocked. |
| **FILE-03**| **MEDIUM** | `lib/validation/schemas.ts`<br>`actions/` | **PARTIALLY FIXED** | Centralized Zod schemas created and applied to `assets.ts`, `work-orders.ts`, `inventory.ts`, and `checklists.ts`. However, `requests.ts`, `maintenance.ts`, `team.ts`, `workspace.ts`, and `auth.ts` do not use Zod schemas. | `tests/phase4-remediation.test.ts` (Test 4) | Remaining server actions rely on manual string casting and type parsing. |
| **PERF-01**| **HIGH** | `services/reports.service.ts`<br>`services/asset.service.ts` | **FIXED** | `reports.service.ts` replaced full-table memory dumps with database count queries, lean projections, and capped CSV export datasets (`take: 500`). `AssetService.getAssets` enforces pagination defaults (`limit: 100`, max 250, `skip`). | `tests/phase4-remediation.test.ts` (Tests 6 & 7) | None observed. Heap memory usage is bounded. |
| **PERF-02**| **MEDIUM** | `prisma/schema.prisma` | **PARTIALLY FIXED** | Added composite indexes to `WorkOrder`, `MaintenancePlan`, `MaintenanceRequest`, `AuditLog`, and `InventoryItem` in `schema.prisma`. However, no migration SQL was created under `prisma/migrations/`. | `tests/phase4-remediation.test.ts` (Test 5) | **Schema drift:** Indexes exist in code but have not been deployed to PostgreSQL. |
| **OPS-01** | **HIGH** | `lib/env.ts`<br>`lib/auth/server.ts`<br>`lib/db.ts` | **FIXED** | Fail-fast environment validator `validateEnvironment()`, `getDatabaseConnectionString()`, and `getAuthSecret()` rejects insecure fallback strings in production runtime. Safe during `next build`. | `tests/phase4-remediation.test.ts` (Test 8) | None observed. Fails fast on misconfigured deployments. |
| **UX-01**  | **MEDIUM** | `MobileNavSheet.tsx`<br>`WorkOrdersClient.tsx` | **FIXED** | Fixed React 19 hook violations (`react-hooks/set-state-in-effect`). `npx eslint . --quiet` passes with zero errors and zero warnings. | Verified via ESLint execution. | None. Build and lint checks pass cleanly. |

---

## 3. Detailed Audit by Category

### Category 1: Multi-Tenant Isolation Audit

#### Verified Protections
- **Foreign-Key Scoping (SEC-02):** In all verified creation paths (`createWorkOrder`, `createAsset`, `createMaintenancePlan`, `convertToWorkOrder`), related entities (`assetId`, `technicianId`, `categoryId`, `locationId`) are queried with explicit `{ tenantId }` matching the authenticated user. Cross-tenant equipment hijacking is impossible.
- **Server Action Scoping:** In `src/app/actions/workspace.ts`, all operations (`createDepartment`, `deleteDepartment`, `createLocation`, `deleteLocation`, `deleteCategory`) query using `{ id, tenantId }`. Cross-tenant administrative tampering is prevented.
- **Data Filtering:** Aggregations and queries in `src/lib/services/dashboard.service.ts` explicitly scope `db.asset`, `db.workOrder`, `db.maintenanceRequest`, `db.inventoryItem`, and `db.auditLog` to `tenantId`.

#### Identified Weaknesses
1. **Incomplete Model Interception in `getTenantDb()` (NEW-SEC-01):**  
   Line 111 of `src/lib/db.ts` defines:
   ```typescript
   const modelsWithTenantId = ["Asset", "WorkOrder", "MaintenancePlan"];
   ```
   The Prisma extension that intercepts queries only attaches `{ tenantId }` to those 3 models. The remaining 11 models (`User`, `Department`, `Location`, `AssetCategory`, `MaintenanceRequest`, `MaintenanceRecord`, `InventoryItem`, `InventoryTransaction`, `Notification`, `AuditLog`, `Invitation`) are completely ignored by the extension. If any developer or new feature queries `db.inventoryItem.findMany()` without manually providing `where: { tenantId }`, Prisma will execute a global un-scoped query across all organizations.
2. **Public Vercel Blob Assets (NEW-SEC-05):**  
   `StorageService.uploadFile` in `src/lib/services/storage.service.ts` uploads all files with `access: 'public'`. While document database records are scoped to tenants, the physical CDN URLs are accessible to anyone possessing the link.

---

### Category 2: Authentication and Session Security

#### Verified Protections
- **Active Workspace Cookie Resolution (AUTH-04):** The session resolver `getSessionUser()` in `src/lib/auth/session.ts` reads the `operant_active_tenant` cookie and verifies that the authenticated user possesses an `ACTIVE` membership row for that specific `tenantId`.
- **Workspace Switching Authorization:** `switchWorkspaceAction` rejects any switch attempt unless `prisma.user.findFirst({ where: { email, tenantId: targetTenantId, status: "ACTIVE" } })` succeeds.
- **Tenant Provisioning Authentication (AUTH-02):** `provisionTenant` verifies the caller's session email against the payload email before creating an organization.
- **Inactive/Suspended User Blocking:** `getAuthenticatedUser()` in `src/lib/services/auth.service.ts` checks `user.status !== "ACTIVE"` from the database on every authenticated request and redirects to `/signin?error=inactive`.

#### Identified Weaknesses
1. **No-Op Session Deletion for Suspended Users (NEW-SEC-03):**  
   In `src/app/actions/team.ts` lines 103–105 and `src/lib/auth/session.ts` line 235:
   ```typescript
   await tx.session.deleteMany({ where: { userId: targetUserId } });
   ```
   This deletes rows from the legacy `Session` table, which is never populated by Neon Auth. The client's cryptographically signed cookie remains valid with Neon Auth until expiration. While application-level checks in `getAuthenticatedUser()` mitigate this by checking `user.status` in PostgreSQL on every request, the session cookie is not actively invalidated at the authentication provider level.
2. **Self-Service Workspace Creation Blocked for Invited Users:**  
   In `src/app/actions/auth.ts` lines 48–51:
   ```typescript
   const existingUser = await prisma.user.findFirst({ where: { email } });
   if (existingUser) return { error: null };
   ```
   If a user accepts an invitation to Workspace A and later attempts to create their own company workspace via `provisionTenant`, the query finds their record in Workspace A and exits without creating the new tenant.

---

### Category 3: Role-Based Access Control (RBAC)

#### Verified Protections
- **Asset Management Role Restrictions (RBAC-01):** Requesters and Technicians cannot create assets, upload documents, delete documents, or import assets.
- **Work Order Assignment Restrictions (RBAC-02):** Reassigning, unassigning, and rescheduling work orders are restricted to `OWNER`, `ADMIN`, and `MANAGER`.
- **Technician Execution Boundary (RBAC-02):** Technicians can only update status or complete work orders assigned to their own user ID (`workOrder.technicianId === user.id`).
- **Role Permission Inheritance (RBAC-03):** `hasPermission()` in `src/lib/auth/permissions.ts` dynamically falls back to `ROLE_PERMISSION_TEMPLATES[user.role]` if a user's database permissions array is empty.

#### Expected vs. Actual Permission Matrix

| Operation | Admin (Exp / Act) | Manager (Exp / Act) | Technician (Exp / Act) | Requester (Exp / Act) | Server Enforcement Point |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Manage Assets** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `actions/assets.ts:37` (`assets.manage`) |
| **Upload/Delete Asset Docs** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `actions/assets.ts:90,141` (`assets.manage`) |
| **Submit Maintenance Request** | Yes / **Yes** | Yes / **Yes** | Yes / **Yes** | Yes / **Yes** | `services/request.service.ts:181` |
| **Approve/Reject Request** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/request.service.ts:237` |
| **Convert Request to WO** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/request.service.ts:302` |
| **Create Direct Work Order** | Yes / **Yes** | Yes / **Yes** | Yes / **Yes** | No / **No** | `actions/work-orders.ts:20` |
| **Assign/Reschedule WO** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/work-order.service.ts:145,183` |
| **Execute Assigned WO** | Yes / **Yes** | Yes / **Yes** | Yes / **Yes** | No / **No** | `services/work-order.service.ts:271,335` |
| **Execute Unassigned WO** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/work-order.service.ts:271,335` |
| **Toggle Checklist Items** | Yes / **Yes** | Yes / **Yes** | Assigned / **ANY** | No / **No** | `actions/checklists.ts:30` (Missing tech check) |
| **Manage PM Plans** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/maintenance-plan.service.ts:154` |
| **Create Inventory Items** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `services/inventory.service.ts:184` |
| **Adjust Stock / Parts** | Yes / **Yes** | Yes / **Yes** | Yes / **Yes** | No / **No** | `services/inventory.service.ts:271` |
| **View Analytics Reports** | Yes / **Yes** | Yes / **Yes** | No / **No** | No / **No** | `app/(app)/reports/page.tsx:6` (`reports.view`) |
| **Manage Team & Invites** | Yes / **Yes** | No / **No** | No / **No** | No / **No** | `actions/team.ts:24,77,131` (`team.manage`) |
| **Manage Workspace Settings** | Yes / **Yes** | No / **No** | No / **No** | No / **No** | `actions/workspace.ts:15` (`workspace.manage`) |

#### Identified Weaknesses
1. **Technician Checklist Modification on Unassigned Work Orders (NEW-SEC-02):**  
   In `src/app/actions/checklists.ts`, lines 29–32 block `REQUESTER`, but allow any `TECHNICIAN` to toggle checklist items on work orders assigned to another technician.
2. **Privilege Escalation to OWNER via Member Invitation (NEW-SEC-04):**  
   In `src/app/actions/team.ts`, `inviteMemberAction(email, role)` does not prevent a caller with `team.manage` from inviting a user with `role: "OWNER"`.

---

### Category 4: Business Logic and Data Integrity

#### Verified Protections
- **Atomic Stock Deduction (DATA-01):** Both work order completion and manual stock deductions use `updateMany` conditional decrements:
  ```typescript
  const deductResult = await tx.inventoryItem.updateMany({
    where: { id: item.id, tenantId, quantity: { gte: part.quantity } },
    data: { quantity: { decrement: part.quantity } },
  });
  if (deductResult.count === 0) throw new Error("Insufficient stock...");
  ```
  Negative stock balances cannot be created via application transactions.
- **Terminal State Protection on Work Orders:** Completed and cancelled work orders cannot be rescheduled, reassigned, or completed again (`validTransitions` mapping enforced).
- **Maintenance Request Conversion (DATA-02):** Rejected or closed requests cannot be converted to work orders. Duplicate conversion is prevented via atomic request status updates inside `$transaction`.
- **Preventive Maintenance Schedule Integrity (DATA-03):** Deactivated plans cannot generate work orders. Active plans atomically advance `nextDueDate` within `$transaction`, preventing schedule leap race conditions.

#### Identified Weaknesses
1. **Checklist Mutation on Closed Work Orders (NEW-SEC-02):**  
   `toggleChecklistItem` updates checklist completion without checking `workOrder.status`. A user can toggle checklist items on a `COMPLETED` or `CANCELLED` work order, altering historic compliance records.
2. **Missing Database-Level Check Constraint on Inventory (NEW-DATA-01):**  
   The constraint `CHECK (quantity >= 0)` exists only in application code and is not enforced at the PostgreSQL table level.

---

### Category 5: File Security and Data Validation

#### Verified Protections
- **Binary Magic Byte Inspection (FILE-01):** `validateFileMagicBytes` in `src/lib/validation/files.ts` validates file headers before streaming to cloud storage, blocking disguised executables (PE, ELF, Mach-O, scripts).
- **Verified Blob URL Deletion (FILE-02):** Deleting asset documents retrieves the target URL from the database within the tenant boundary, preventing arbitrary deletion.
- **Centralized Schemas (FILE-03):** Centralized Zod schemas enforce type coercion and constraints on assets, work orders, inventory adjustments, and checklists.

#### Identified Weaknesses
1. **Unvalidated Actions in Secondary Modules (FILE-03):**  
   `src/app/actions/requests.ts`, `maintenance.ts`, `team.ts`, and `workspace.ts` still use manual parameter extraction without Zod validation.
2. **Public Storage Access (NEW-SEC-05):**  
   All files uploaded to Vercel Blob remain publicly readable without authentication.

---

### Category 6: Database and Schema Security

#### Verified Protections
- **Foreign Key Cascades:** `User`, `Asset`, `WorkOrder`, `InventoryItem`, and other tenant entities have `onDelete: Cascade` bound to `Tenant`.
- **Composite Unique Constraints:** `Asset` (`[tenantId, assetCode]`), `InventoryItem` (`[tenantId, partNumber]`), `WorkOrder` (`[tenantId, workOrderNumber]`), and `User` (`[tenantId, email]`) prevent duplicate identifiers within a workspace.

#### Identified Weaknesses
1. **Missing Migration for Phase 4 Indexes (NEW-PERF-01):**  
   Composite indexes added to `prisma/schema.prisma` are not present in `prisma/migrations/`. A fresh database deployment or `prisma migrate deploy` will not create these indexes on PostgreSQL.

---

### Category 7: Production Operations, Secrets & Deployments

#### Verified Protections
- **Fail-Fast Runtime Validation (OPS-01):** `src/lib/env.ts` throws a fatal error on boot if `DATABASE_URL` or `NEON_AUTH_COOKIE_SECRET` contain insecure placeholders during production runtime.
- **Build Isolation:** Next.js compile-time phase (`phase-production-build`) is exempted from database connectivity requirements, permitting clean static compilation.

#### Identified Weaknesses
1. **Lack of Rate Limiting (NEW-OPS-01):**  
   No rate limiting exists on sensitive server actions (e.g. member invitations, bulk asset imports, file uploads).

---

## 4. New Findings & Technical Vulnerability Details

---

### Finding NEW-SEC-01: `getTenantDb()` Incomplete Model Extension Coverage
- **Severity:** **HIGH**
- **Affected File:** [`src/lib/db.ts#L111`](file:///home/sope/Projects/operant/src/lib/db.ts#L111)
- **Technical Explanation:**  
  `getTenantDb(tenantId)` wraps the Prisma client with an extension that automatically injects `{ tenantId }` into query filters. However, line 111 defines:
  ```typescript
  const modelsWithTenantId = ["Asset", "WorkOrder", "MaintenancePlan"];
  ```
  The Prisma schema contains 14 tenant-owned models. The remaining 11 models (`User`, `Department`, `Location`, `AssetCategory`, `MaintenanceRequest`, `MaintenanceRecord`, `InventoryItem`, `InventoryTransaction`, `Notification`, `AuditLog`, `Invitation`) are excluded. If any query on these models is executed through `getTenantDb` without manually appending `where: { tenantId }`, the query executes across all tenants.
- **Attack Scenario:**  
  A developer implements a new dashboard component using `const db = getTenantDb(user.tenantId); const items = await db.inventoryItem.findMany();`. Because `InventoryItem` is not in `modelsWithTenantId`, the query executes globally, leaking stock data from other tenants.
- **Recommended Remediation:**  
  Update `modelsWithTenantId` to include all 14 models with `tenantId`:
  ```typescript
  const modelsWithTenantId = [
    "Asset", "WorkOrder", "MaintenancePlan", "MaintenanceRequest",
    "MaintenanceRecord", "InventoryItem", "InventoryTransaction",
    "Department", "Location", "AssetCategory", "User", "AuditLog",
    "Notification", "Invitation"
  ];
  ```

---

### Finding NEW-SEC-02: Checklist Status Mutation on Closed Work Orders & Technician Assignment Bypass
- **Severity:** **HIGH**
- **Affected File:** [`src/app/actions/checklists.ts#L35-L67`](file:///home/sope/Projects/operant/src/app/actions/checklists.ts#L35-L67)
- **Technical Explanation:**  
  `toggleChecklistItem(itemId, isCompleted)` verifies that the item belongs to the caller's tenant. However:
  1. It does not verify that `workOrder.technicianId === user.id` when `user.role === "TECHNICIAN"`. Any technician in the organization can check off items on work orders assigned to colleagues.
  2. It does not inspect `workOrder.status`. A user can toggle checklist items on `COMPLETED` or `CANCELLED` work orders.
- **Attack Scenario:**  
  A compliance audit investigates a failed chiller. A technician navigates to the historical completed work order URL and checks off omitted inspection steps after the incident occurred, tampering with legal maintenance records.
- **Recommended Remediation:**  
  In `toggleChecklistItem`, add status and technician ownership checks:
  ```typescript
  if (item.workOrder.status === "COMPLETED" || item.workOrder.status === "CANCELLED") {
    throw new Error("Cannot modify checklists on closed or completed work orders.");
  }
  if (user.role === "TECHNICIAN" && item.workOrder.technicianId !== user.id) {
    throw new Error("Technicians can only update checklists for work orders assigned to them.");
  }
  ```

---

### Finding NEW-SEC-03: Session Invalidation Targets Unused Legacy Table
- **Severity:** **MEDIUM**
- **Affected Files:** [`src/app/actions/team.ts#L103-L105`](file:///home/sope/Projects/operant/src/app/actions/team.ts#L103-L105), [`src/lib/auth/session.ts#L226-L242`](file:///home/sope/Projects/operant/src/lib/auth/session.ts#L226-L242)
- **Technical Explanation:**  
  When an administrator suspends a user, `updateUserStatusAction` executes `tx.session.deleteMany({ where: { userId: targetUserId } })`. Similarly, `invalidateAllUserSessions` targets `prisma.session`. Because authentication was migrated to Neon Auth (`@neondatabase/auth`), session cookies are managed by the external auth provider. Deleting rows from `prisma.session` does not invalidate the browser's Neon Auth session cookie.
- **Impact & Mitigations:**  
  `getAuthenticatedUser()` checks `user.status === "ACTIVE"` on every authenticated request and redirects to `/signin?error=inactive`. Therefore, suspended users cannot access protected views or actions. However, the session remains active at the identity provider level.
- **Recommended Remediation:**  
  Invoke Neon Auth's administrative API or revocation endpoint to invalidate provider sessions upon status changes, or drop the dead `Session` model.

---

### Finding NEW-SEC-04: Privilege Escalation to OWNER via Member Invitation
- **Severity:** **MEDIUM**
- **Affected Files:** [`src/app/actions/team.ts#L130-L133`](file:///home/sope/Projects/operant/src/app/actions/team.ts#L130-L133), [`src/lib/services/team.service.ts#L50-L75`](file:///home/sope/Projects/operant/src/lib/services/team.service.ts#L50-L75)
- **Technical Explanation:**  
  `inviteMemberAction(email: string, role: UserRole)` requires `team.manage` permission, which is granted to Administrators. The action does not restrict what `role` can be assigned. An Administrator can invite an external account as `role: "OWNER"`.
- **Attack Scenario:**  
  A rogue or compromised Administrator account invites an attacker email with `role: "OWNER"`. Upon accepting, the attacker gains full Owner status with immutable privileges.
- **Recommended Remediation:**  
  Enforce that only the current Workspace Owner can invite or assign the `OWNER` role:
  ```typescript
  if (role === "OWNER" && caller.role !== "OWNER") {
    throw new Error("Only the Workspace Owner can grant or invite the Owner role.");
  }
  ```

---

### Finding NEW-SEC-05: Public Unauthenticated Asset Document Exposure in Vercel Blob
- **Severity:** **MEDIUM**
- **Affected File:** [`src/lib/services/storage.service.ts#L7-L15`](file:///home/sope/Projects/operant/src/lib/services/storage.service.ts#L7-L15)
- **Technical Explanation:**  
  In `StorageService.uploadFile`, files are uploaded with `{ access: 'public' }`. The returned URL (`https://...public.blob.vercel-storage.com/...`) is directly reachable on the public internet without an active session or tenant cookie.
- **Attack Scenario:**  
  An organization uploads sensitive facility blueprints or compliance certificates. An employee shares the link or a URL is leaked via referrer headers; any unauthorized external party can download the document.
- **Recommended Remediation:**  
  For sensitive documents, use private blob storage with pre-signed URLs or stream document downloads through an authenticated route handler (`/api/assets/[assetId]/documents/[docId]`).

---

### Finding NEW-PERF-01: Schema Drift with Missing Migration for Composite Indexes
- **Severity:** **HIGH**
- **Affected Files:** [`prisma/schema.prisma#L361-L627`](file:///home/sope/Projects/operant/prisma/schema.prisma#L361-L627), [`prisma/migrations/`](file:///home/sope/Projects/operant/prisma/migrations/)
- **Technical Explanation:**  
  Phase 4 added composite indexes to `WorkOrder`, `MaintenancePlan`, `MaintenanceRequest`, `AuditLog`, and `InventoryItem` in `schema.prisma`. However, no migration was generated in `prisma/migrations/`. The migration directory contains only the initial `20260921223326_add_better_auth_tables`. When deployed, `prisma migrate deploy` will not execute any DDL for these indexes, leaving PostgreSQL without composite indexes on high-frequency query paths.
- **Recommended Remediation:**  
  Generate the migration with direct unpooled database connectivity:
  ```bash
  npx prisma migrate dev --name add_performance_composite_indexes
  ```

---

### Finding NEW-DATA-01: Missing Database-Level Non-Negative Inventory Constraint
- **Severity:** **MEDIUM**
- **Affected File:** [`prisma/schema.prisma#L510-L545`](file:///home/sope/Projects/operant/prisma/schema.prisma#L510-L545)
- **Technical Explanation:**  
  Application transactions in `WorkOrderService` and `InventoryService` enforce non-negative stock deductions. However, the database check constraint `CHECK (quantity >= 0)` was not created in PostgreSQL.
- **Recommended Remediation:**  
  Add a PostgreSQL check constraint via migration:
  ```sql
  ALTER TABLE "InventoryItem" ADD CONSTRAINT chk_inventory_quantity_non_negative CHECK (quantity >= 0);
  ```

---

### Finding NEW-OPS-01: Complete Absence of Rate Limiting Across Sensitive Server Actions
- **Severity:** **MEDIUM**
- **Affected Files:** [`src/app/actions/team.ts`](file:///home/sope/Projects/operant/src/app/actions/team.ts), [`src/app/actions/assets.ts`](file:///home/sope/Projects/operant/src/app/actions/assets.ts), [`src/app/actions/requests.ts`](file:///home/sope/Projects/operant/src/app/actions/requests.ts)
- **Technical Explanation:**  
  No rate limiting or IP/user token throttling is configured on server actions. Endpoints like `inviteMemberAction` can be triggered repeatedly in a loop, exhausting SMTP quotas or triggering spam blacklisting.
- **Recommended Remediation:**  
  Implement token bucket rate limiting (e.g. `@upstash/ratelimit` or Redis sliding window) on email dispatch and batch import endpoints.

---

## 5. Verification Results & Command Logs

The following independent verification checks were executed on the repository:

### 1. Automated Test Suite Execution
```bash
npm test
```
**Result:** Exit Code 0 (All 33 tests passed in 2.16s).
- `tests/phase1-remediation.test.ts`: 7 passed (0 failed).
- `tests/phase2-remediation.test.ts`: 7 passed (0 failed).
- `tests/phase3-remediation.test.ts`: 11 passed (0 failed).
- `tests/phase4-remediation.test.ts`: 8 passed (0 failed).

### 2. TypeScript Compilation Check
```bash
npx tsc --noEmit
```
**Result:** Exit Code 0 (Zero type errors). Clean compilation across all 26 application routes and backend services.

### 3. ESLint Code Quality Check
```bash
npx eslint . --quiet
```
**Result:** Exit Code 0 (Zero errors, zero warnings). React 19 hook issues identified in earlier audits have been completely resolved.

### 4. Production Turbopack Build
```bash
npm run build
```
**Result:** Exit Code 0.
- `prisma generate`: Generated Prisma Client (v7.9.1) in 603ms.
- Next.js 16.3.2 Turbopack: Compiled in 1.18s, static worker collection in 2.1s. All 26 static (`○`) and dynamic (`ƒ`) routes compiled without errors.

### 5. Tests Not Performed & Live Requirements
- **External Dependency Scan (`npm audit`):** Failed with HTTP 403 Forbidden because outbound network access to `registry.npmjs.org` is isolated in standard sandbox mode.
- **Live Database Migration Deployment:** `prisma migrate deploy` requires an active connection to unpooled production PostgreSQL (`DATABASE_URL_UNPOOLED`), which was not run in read-only audit mode.
- **Live SMTP Delivery:** Real email delivery requires an outbound network connection to `smtp.gmail.com:465` or Resend API.

---

## 6. Risk Assessment

### Confirmed Vulnerabilities
1. **Schema Drift on High-Frequency Composite Indexes (NEW-PERF-01 - High):** Indexes defined in `schema.prisma` will not exist in PostgreSQL until a migration is generated and deployed.
2. **Incomplete Model Interception in `getTenantDb()` (NEW-SEC-01 - High):** 11 tenant models are excluded from automatic tenant scoping in `src/lib/db.ts`.
3. **Checklist Mutation on Closed Work Orders & Technician Assignment Bypass (NEW-SEC-02 - High):** Incomplete state and role checks in `toggleChecklistItem`.

### Potential Vulnerabilities Requiring Further Investigation
1. **Public Vercel Blob Assets (NEW-SEC-05 - Medium):** Asset attachments are stored with public read access. If compliance requires strict tenant isolation for documents, authenticated streaming is necessary.
2. **Privilege Escalation to Owner via Invitation (NEW-SEC-04 - Medium):** Admins can invite external users with `role: "OWNER"`.

### Non-Security Deficiencies
1. **Idempotent Workspace Creation Block (AUTH-02 Edge Case):** Users who joined via invite cannot create their own workspace through `provisionTenant` due to `where: { email }` collision.
2. **Missing Zod Schemas on Secondary Actions (FILE-03):** `requests.ts`, `maintenance.ts`, `team.ts`, and `workspace.ts` still use manual string parameter extraction.

---

## 7. Remediation Roadmap

### Immediate Fixes (Required Before Deployment)
1. **Generate and Commit Database Migration for Indexes:**
   Run `npx prisma migrate dev --name add_performance_composite_indexes` to generate the SQL file in `prisma/migrations/`.
2. **Expand `modelsWithTenantId` in `src/lib/db.ts`:**
   Add all 14 models (`User`, `Department`, `Location`, `AssetCategory`, `MaintenanceRequest`, `MaintenanceRecord`, `InventoryItem`, `InventoryTransaction`, `Notification`, `AuditLog`, `Invitation`) to ensure automatic query scoping.
3. **Harden `toggleChecklistItem` in `src/app/actions/checklists.ts`:**
   Enforce that the work order status is not `COMPLETED` or `CANCELLED`, and require that technicians can only toggle items on work orders assigned to them.
4. **Restrict Owner Invitations in `src/app/actions/team.ts`:**
   Block non-owners from inviting or setting `role: "OWNER"`.

### Recommended Post-Launch Improvements
1. **Authenticated Document Delivery:**
   Transition sensitive file attachments to private storage with authenticated route streaming.
2. **Database Check Constraint on Inventory:**
   Deploy `ALTER TABLE "InventoryItem" ADD CONSTRAINT chk_inventory_quantity_non_negative CHECK (quantity >= 0);`.
3. **Comprehensive Zod Schemas:**
   Add schemas for `requests.ts`, `maintenance.ts`, `team.ts`, and `workspace.ts`.
4. **Rate Limiting:**
   Integrate rate limiting on email-triggering and file upload server actions.

---

## 8. Final Production Readiness Decision

### Decision: **CONDITIONALLY READY**

### Evidence & Justification:
Operant CMMS has successfully eliminated all known **CRITICAL** severity vulnerabilities:
- Multi-tenant data leakage across dashboard KPIs, technicians, and work order creation has been stopped with server-side tenant validations.
- Concurrent inventory over-deduction and negative stock anomalies are prevented via atomic database transactions.
- Team invitation acceptance and role permission inheritance have been repaired.
- Binary magic byte validation protects file upload endpoints against executable spoofing.
- The build, TypeScript compiler, ESLint, and 33 automated tests pass with 100% success.

However, the release cannot be declared unconditionally **READY** because:
1. **Database Schema Drift:** The composite indexes that optimize high-frequency production queries exist only in the schema file; no migration SQL exists in `prisma/migrations/` to apply them to PostgreSQL.
2. **Checklist State & Role Gaps:** Closed work orders can have checklist items modified, and technicians can alter checklists on work orders assigned to others.
3. **Architectural Extension Coverage:** `getTenantDb` leaves 11 tenant models unmonitored by its Prisma extension.

Applying the immediate fixes outlined in Section 7 will elevate Operant CMMS to full **GO (APPROVED FOR PRODUCTION RELEASE)**.
