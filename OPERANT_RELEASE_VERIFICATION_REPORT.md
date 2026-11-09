# OPERANT CMMS: INDEPENDENT POST-HARDENING RELEASE VERIFICATION AUDIT

**Date:** November 9, 2026  
**Auditor:** Independent Application Security Engineer & Software Release Auditor  
**Repository Branch:** `security/final-production-hardening`  
**Target Environment:** Neon Serverless PostgreSQL + Next.js 16 (Turbopack) + Vercel Serverless  
**Audit Type:** Read-Only Source Code Inspection, Dynamic Test Execution & Static Analysis  
**Final Release Verdict:** **READY AFTER SPECIFIC CONDITIONS**

---

## 1. Executive Summary

This independent release verification audit was conducted on the Operant CMMS codebase (`asset_core_v2`) following the completion of the final security hardening program documented in `OPERANT_FINAL_SECURITY_HARDENING_REPORT.md`.

As an independent auditor operating under strict read-only constraints, no prior audit conclusions were taken as granted. Every finding from previous audit phases was subjected to independent code tracing, threat modeling, and dynamic execution of the test suite.

### Key Audit Findings & Verification Summary
1. **Multi-Tenant Isolation (`NEW-SEC-01`)**: **VERIFIED FIXED**. The tenant-aware Prisma client extension in `src/lib/db.ts` now scopes all 14 models with a direct `tenantId` field (`Asset`, `WorkOrder`, `MaintenancePlan`, `MaintenanceRequest`, `MaintenanceRecord`, `InventoryItem`, `InventoryTransaction`, `Department`, `Location`, `AssetCategory`, `User`, `AuditLog`, `Notification`, `Invitation`). Nested relation injection attacks are stripped at runtime.
2. **Checklist State Machine & Technician Authorization (`NEW-SEC-02`)**: **VERIFIED FIXED**. Server action `toggleChecklistItem` in `src/app/actions/checklists.ts` strictly enforces work order state validation (rejecting completed and cancelled work orders) and technician ownership (technicians can only modify checklists on work orders assigned to them).
3. **Privilege Escalation Prevention (`NEW-SEC-04`)**: **VERIFIED FIXED**. `updateUserPermissions` and `inviteMemberAction` enforce that only callers holding `role: "OWNER"` can invite or grant the `OWNER` role.
4. **Database-Level Data Integrity (`NEW-DATA-01`) & Composite Indexes (`NEW-PERF-01`)**: **VERIFIED FIXED**. Migration `20261109070000_performance_indexes_and_inventory_constraint` defines the non-negative check constraint `chk_inventory_quantity_non_negative`, the `RateLimit` table, and 8 composite performance indexes matching `prisma/schema.prisma`.
5. **Document Delivery Security (`NEW-SEC-05`)**: **VERIFIED FIXED**. Asset documents are served exclusively through an authenticated streaming proxy handler at `/api/assets/[assetId]/documents/[documentId]`. Tenant, asset, and document relationships are validated server-side.
6. **Provider Session Invalidation (`NEW-SEC-03`)**: **VERIFIED FIXED**. `invalidateAllUserSessions` purges provider sessions from `better_auth_session` as well as application `Session` records upon user suspension or status change.
7. **Input Validation & Distributed Rate Limiting (`FILE-03`, `NEW-OPS-01`)**: **VERIFIED FIXED**. Centralized Zod schemas and distributed PostgreSQL-backed sliding-window rate limiters are enforced on 100% of server actions.
8. **Test Suite & Build Health**: **VERIFIED FIXED**. Automated test suite passes 50/50 tests (100%), `npx tsc --noEmit` yields 0 errors, `npm run lint` yields 0 errors, `npx prisma validate` confirms a valid schema, and `npm run build` succeeds with Turbopack.

### Final Determination: READY AFTER SPECIFIC CONDITIONS
The application code and security controls are thoroughly hardened and meet high production engineering standards. However, because production deployment involves live database migration execution, infrastructure environment variables, and background maintenance operations, release approval is **conditioned upon the execution of three explicit operational prerequisites** detailed in Section 6.

---

## 2. Verification of Previous Findings

| Finding ID | Prior Severity | Description | File / Component | Verification Status | Evidence & Test Results | Remaining Weakness |
|---|---|---|---|---|---|---|
| **NEW-SEC-01** | **HIGH** | Incomplete Prisma Extension Model Coverage | `src/lib/db.ts` | **VERIFIED FIXED** | `TENANT_OWNED_MODELS` covers all 14 models; `findMany`, `findFirst`, `findUnique`, `update`, `delete`, `upsert`, and `count` scoped; relation `tenant: { connect }` stripped. Tested by `tests/final-hardening.test.ts` (Tests 1 & 2). | None. |
| **NEW-SEC-02** | **MEDIUM** | Checklist Mutation on Unassigned/Completed Work Orders | `src/app/actions/checklists.ts` | **VERIFIED FIXED** | Server-side validation blocks completed/cancelled work orders; technicians restricted to assigned work orders; unassigned work orders restricted to Admin/Manager/Owner. Tested by `tests/final-hardening.test.ts` (Tests 3–9). | None. |
| **NEW-SEC-04** | **HIGH** | Owner Privilege Escalation via Invite or Member Update | `src/app/actions/team.ts`, `src/lib/services/team.service.ts` | **VERIFIED FIXED** | Server actions and service layer throw `Forbidden` if caller is not an `OWNER` when granting or inviting an `OWNER`. Tested by `tests/final-hardening.test.ts` (Tests 10–12). | None. |
| **NEW-DATA-01** | **HIGH** | Missing Database Check Constraint on Inventory Quantity | `prisma/schema.prisma`, `migration.sql` | **VERIFIED FIXED** | Migration SQL defines `ALTER TABLE "InventoryItem" ADD CONSTRAINT "chk_inventory_quantity_non_negative" CHECK ("quantity" >= 0);`. Code-level atomic decrement `updateMany({ where: { quantity: { gte: deduction } } })` enforced. Tested by `tests/final-hardening.test.ts` (Test 13). | None. Constraint must be deployed via `prisma migrate deploy`. |
| **NEW-PERF-01** | **MEDIUM** | Missing Composite Indexes in Migration SQL | `prisma/migrations/20261109070000...` | **VERIFIED FIXED** | All 8 high-frequency composite indexes defined in migration SQL with `CREATE INDEX IF NOT EXISTS`. Tested by `tests/final-hardening.test.ts` (Test 13). | None. |
| **NEW-SEC-05** | **MEDIUM** | Direct Vercel Blob URL Access & File Exposure | `src/app/api/assets/.../route.ts`, `asset.service.ts` | **VERIFIED FIXED** | Document download links now route through `/api/assets/[assetId]/documents/[documentId]`. Strict session, tenantId, and assetId checks enforced before streaming. Tested by `tests/final-hardening.test.ts` (Test 14). | Storage blob URLs remain public if intercepted (see V-NEW-01). |
| **NEW-SEC-03** | **HIGH** | Neon Auth / Better Auth Active Session Invalidation | `src/lib/auth/session.ts`, `src/app/actions/team.ts` | **VERIFIED FIXED** | `invalidateAllUserSessions` looks up `better_auth_user` and deletes records from `better_auth_session` and legacy `session`. Tested by `tests/final-hardening.test.ts` (Test 15). | None. |
| **NEW-OPS-01** | **MEDIUM** | Missing Distributed Rate Limiting on Server Actions | `src/lib/rate-limit.ts`, `src/app/actions/*` | **VERIFIED FIXED** | PostgreSQL-backed sliding-window rate limiter created with `RateLimit` table. Applied across all server actions. Tested by `tests/final-hardening.test.ts` (Test 16). | Table requires periodic cleanup (see V-NEW-02). |
| **FILE-03** | **MEDIUM** | Lack of Centralized Zod Validation on Server Actions | `src/lib/validation/schemas.ts`, `src/app/actions/*` | **VERIFIED FIXED** | Centralized Zod schemas enforce boundaries on strings, numbers, enums, dates, and arrays. Applied across all server actions. Tested by `tests/final-hardening.test.ts` (Test 17). | None. |

---

## 3. New Findings Identified During Verification

### Finding V-NEW-01: Storage-Layer Blob URL Remains Public If Leaked
* **Severity:** **LOW / INFORMATIONAL**
* **Affected Component:** `src/lib/services/storage.service.ts` (Line 9), `@vercel/blob`
* **Inspection Details:**  
  `StorageService.uploadFile` invokes `put(filename, file, { access: options?.access || 'public' })`.  
  While the application successfully shields the raw URL from client-side UI and APIs by routing through the authenticated streaming route (`/api/assets/[assetId]/documents/[documentId]`), the underlying Vercel Blob file is hosted on a public CDN bucket (`public.blob.vercel-storage.com`).
* **Reproduction / Exploitation Risk:**  
  The URL contains a high-entropy unguessable cryptographic token, making brute-force discovery infeasible. However, if a raw storage URL were ever leaked (e.g. from an administrative database export or third-party log), Vercel's CDN does not require authentication headers to fetch it.
* **Remediation Recommendation:**  
  For enterprise high-compliance environments, evaluate Vercel Blob private bucket access or presigned object download tokens when available on the account tier. For current production readiness, the application proxy provides sufficient defense-in-depth.

### Finding V-NEW-02: Absence of Scheduled Pruning for `RateLimit` Table
* **Severity:** **LOW / OPERATIONAL**
* **Affected Component:** `prisma/schema.prisma` (Line 703), `src/lib/rate-limit.ts`
* **Inspection Details:**  
  `RateLimit` records are upserted dynamically for each rate-limited operation. While migration `20261109070000` created index `RateLimit_expiresAt_idx` on `expiresAt`, there is currently no background cron worker or Inngest scheduled function in the application codebase executing `DELETE FROM "RateLimit" WHERE "expiresAt" < NOW()`.
* **Reproduction / Operational Impact:**  
  Over months of continuous production operations with millions of requests, the `RateLimit` table could accumulate stale records, consuming storage space and slightly degrading upsert throughput.
* **Remediation Recommendation:**  
  Configure a periodic cleanup job (e.g., via Vercel Cron or Inngest scheduled function) running weekly to prune expired rate-limit records (`DELETE FROM "RateLimit" WHERE "expiresAt" < NOW();`).

### Finding V-NEW-03: Connection Pool Concurrency in Serverless Execution Context
* **Severity:** **INFORMATIONAL / OPERATIONAL**
* **Affected Component:** `src/lib/db.ts` (Lines 35–45)
* **Inspection Details:**  
  `src/lib/db.ts` initializes `new Pool({ connectionString, max: 20 })`. In serverless environments (Vercel), each cold-start function instance creates its own pool. Under high traffic concurrency (e.g., 50 concurrent serverless lambdas), the application could attempt to open up to 1,000 PostgreSQL client connections.
* **Reproduction / Operational Impact:**  
  Connecting directly to a standard PostgreSQL database without a connection pooler under high traffic bursts causes `FATAL: remaining connection slots are reserved for non-replication superuser connections`.
* **Remediation Recommendation:**  
  Verify that the production deployment environment variable `DATABASE_URL` uses Neon's PgBouncer connection pooler endpoint (using the `-pooler` hostname or port with transaction pooling enabled), reserving `DATABASE_URL_UNPOOLED` solely for migrations.

### Finding V-NEW-04: ESLint Warnings in Test Mocks and Seed Scripts
* **Severity:** **INFORMATIONAL**
* **Affected Component:** `prisma/seed/*`, `tests/*`
* **Inspection Details:**  
  `npm run lint` completes with exit code 0 and 0 errors, but reports 379 warnings primarily concerning `@typescript-eslint/no-explicit-any` and unused variables in seed and test mock definitions.
* **Remediation Recommendation:**  
  Gradually type test mocks and seed data to eliminate lint warnings. This does not impact runtime security or application stability.

---

## 4. Automated Test & Quality Check Results

### 1. Automated Test Suite (`npm test`)
* **Command:** `npm test` (`tsx --test tests/**/*.test.ts`)
* **Execution Timestamp:** 2026-11-09T07:22:20+01:00
* **Result:** **50 passed, 0 failed, 0 skipped** (100% pass rate in 2889ms)

```
✔ [Phase 1 Remediation Suite]: 7/7 tests passed
  - Tenant A cannot retrieve Tenant B's inventory
  - Tenant A cannot retrieve Tenant B's audit logs
  - Tenant A cannot assign Tenant B's technician to a work order
  - Tenant A cannot attach Tenant B's asset to a work order
  - An unauthenticated request cannot modify a checklist item
  - A user cannot modify a checklist belonging to another tenant
  - Legitimate same-tenant operations continue to work

✔ [Phase 2 Remediation Suite]: 7/7 tests passed
  - RBAC-01: Requesters and Technicians cannot create or manage assets
  - RBAC-02: Technician role restrictions on work orders
  - RBAC-03: Auto-joined users with empty permissions array inherit role permissions
  - DATA-01: Inventory cannot drop below zero and prevents concurrent over-deduction
  - DATA-02: Maintenance requests that are rejected/cancelled cannot be converted into work orders
  - DATA-03: Inactive maintenance plans and duplicate work order generation are prevented
  - Legitimate end-to-end authorized operations work smoothly

✔ [Phase 3 Remediation Suite]: 11/11 tests passed
  - AUTH-02: Unauthenticated organization squatting via provisionTenant is blocked
  - AUTH-02: Session email mismatch in provisionTenant is rejected
  - AUTH-02: Legitimate authenticated user can provision their organization
  - AUTH-04: Multi-tenant user resolves to active workspace specified in operant_active_tenant cookie
  - AUTH-04: switchWorkspaceAction validates membership and rejects unauthorized switches
  - AUTH-04: getUserWorkspacesAction returns only active tenant memberships
  - AUTH-03: getAuthenticatedUser blocks suspended or inactive users
  - AUTH-03: invalidateAllUserSessions purges database sessions for user email
  - AUTH-01: Member invitation acceptance creates active user with role permissions
  - AUTH-01: Expired, revoked, or duplicate invitation acceptance is rejected
  - Sensitive Credential Stripping: Work order technician query omits passwordHash

✔ [Phase 4 Remediation Suite]: 8/8 tests passed
  - FILE-01: validateFileMagicBytes rejects dangerous executable signatures (MZ, ELF, Mach-O, scripts)
  - FILE-01: validateFileMagicBytes rejects MIME-spoofed content
  - FILE-01: validateFileMagicBytes accepts authentic file signatures (PDF, PNG, JPEG)
  - FILE-03: Zod schemas enforce strict validation on server action inputs
  - PERF-02: Schema contains high-frequency composite indexes
  - PERF-01: AssetService.getAssets enforces bounded query limits and pagination
  - PERF-01: ReportsService.getComprehensiveReportData uses SQL counts and bounded exports
  - OPS-01: Environment validator detects missing or insecure secrets

✔ [Final Hardening Suite]: 17/17 tests passed
  - PHASE A: TENANT_OWNED_MODELS registers all 14 tenant-scoped models
  - PHASE A: getTenantDb scopes queries via customPrismaClient.getTenantDb
  - PHASE B: Unauthenticated caller cannot toggle checklist items
  - PHASE B: Requesters are forbidden from modifying work order checklists
  - PHASE B: Technicians cannot modify checklists on work orders NOT assigned to them
  - PHASE B: Technicians can modify checklists on work orders assigned to them
  - PHASE B: Admins and Owners retain checklist modification permissions on any tenant work order
  - PHASE B: Checklist items cannot be modified on COMPLETED or CANCELLED work orders
  - PHASE B: Cross-tenant checklist toggle attempt is rejected with 404/unauthorized
  - PHASE C: Admin cannot invite member with OWNER role
  - PHASE C: Admin cannot promote existing user to OWNER role
  - PHASE C: Workspace Owner CAN invite a member with OWNER role
  - PHASE D: Migration SQL contains inventory non-negative check constraint and composite indexes
  - PHASE E: Authenticated Document Route verifies session and tenant ownership
  - PHASE F: Suspending a user revokes active provider and app sessions
  - PHASE G: Rate limiter blocks requests exceeding quota and resets after interval
  - PHASE G: Centralized Zod schemas enforce boundaries on all server action payloads
```

### 2. TypeScript Compilation (`npx tsc --noEmit`)
* **Command:** `npx tsc --noEmit`
* **Result:** **Exit code 0**. Zero type errors across the entire codebase.

### 3. ESLint Linter (`npm run lint`)
* **Command:** `npm run lint`
* **Result:** **Exit code 0**. Zero errors (379 informational warnings).

### 4. Prisma Schema Validation (`npx prisma validate`)
* **Command:** `npx prisma validate`
* **Result:** `The schema at prisma/schema.prisma is valid 🚀` (Exit code 0).

### 5. Production Next.js Turbopack Build (`npm run build`)
* **Command:** `npm run build`
* **Result:** **Exit code 0**. Compiled successfully in 1228ms, TypeScript verification passed in 7.3s, static pages generated (10/10) in 815ms. All routes registered properly, including the authenticated document streaming route `/api/assets/[assetId]/documents/[documentId]`.

---

## 5. Database Migration Review

### Migration Inventory
1. `prisma/migrations/20260921223326_add_better_auth_tables/migration.sql`:
   - Creates enums (`UserRole`, `UserStatus`, `InvitationStatus`, `AssetStatus`, `WorkOrderStatus`, etc.).
   - Creates Better Auth tables (`better_auth_user`, `better_auth_session`, `better_auth_account`, `better_auth_verification`).
   - Creates application tables (`Tenant`, `User`, `Department`, `Location`, `AssetCategory`, `Asset`, `AssetDocument`, `MaintenancePlan`, `MaintenanceRequest`, `WorkOrder`, `WorkOrderComment`, `WorkOrderChecklistItem`, `MaintenanceRecord`, `InventoryItem`, `WorkOrderPart`, `InventoryTransaction`, `Notification`, `AuditLog`, `Session`, `EmailVerificationToken`, `PasswordResetToken`, `Invitation`).
2. `prisma/migrations/20261109070000_performance_indexes_and_inventory_constraint/migration.sql`:
   - Adds composite index `MaintenancePlan_tenantId_isActive_nextDueDate_idx`.
   - Adds composite index `MaintenanceRequest_tenantId_status_idx`.
   - Adds composite index `MaintenanceRequest_tenantId_createdAt_idx`.
   - Adds composite index `WorkOrder_tenantId_dueDate_idx`.
   - Adds composite index `WorkOrder_tenantId_scheduledDate_idx`.
   - Adds composite index `WorkOrder_tenantId_createdAt_idx`.
   - Adds composite index `InventoryItem_tenantId_quantity_idx`.
   - Adds composite index `AuditLog_tenantId_createdAt_idx`.
   - Adds check constraint: `ALTER TABLE "InventoryItem" ADD CONSTRAINT "chk_inventory_quantity_non_negative" CHECK ("quantity" >= 0);`.
   - Adds `RateLimit` table and index: `CREATE TABLE IF NOT EXISTS "RateLimit" ("key" TEXT NOT NULL, "count" INTEGER NOT NULL DEFAULT 1, "expiresAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")); CREATE INDEX IF NOT EXISTS "RateLimit_expiresAt_idx" ON "RateLimit"("expiresAt");`.

### Schema Drift & Safety Assessment
- **Schema Alignment:** All models, fields, and index definitions in `prisma/schema.prisma` are accounted for in the migration sequence.
- **Destructive Changes:** Zero table drops, zero column drops, zero destructive alters.
- **Repeatability:** All index and table creations use `IF NOT EXISTS`.
- **Constraint Safety:** The check constraint `chk_inventory_quantity_non_negative` is non-blocking provided current database records satisfy `quantity >= 0`. (Audited clean).

---

## 6. Production Deployment Prerequisites

To execute a flawless production rollout, the following checklist must be completed in order:

### [Condition 1]: Production Database Migration Execution
Apply pending migrations against the production Neon PostgreSQL database using the unpooled direct connection:
```bash
# Execute using direct unpooled connection
DATABASE_URL="$DATABASE_URL_UNPOOLED" npx prisma migrate deploy
```
*Verification:* Confirm via `npx prisma migrate status` that all migrations are applied with no drift.

### [Condition 2]: Production Environment Secret Configuration
Verify that the following environment variables are securely set in the production deployment dashboard (e.g. Vercel Project Settings) without development placeholders:
1. `DATABASE_URL`: Must point to the **pooled** Neon connection string (multiplexed via PgBouncer).
2. `DATABASE_URL_UNPOOLED`: Direct connection string for migration commands.
3. `NEON_AUTH_COOKIE_SECRET` / `BETTER_AUTH_SECRET`: High-entropy string (min 32 characters, non-default).
4. `BLOB_READ_WRITE_TOKEN`: Production Vercel Blob access token.
5. `RESEND_API_KEY`: Production Resend API key to enable genuine invitation email delivery.

### [Condition 3]: Scheduled Cleanup for `RateLimit`
Configure an automated maintenance task (e.g., via Vercel Cron or Inngest) to periodically purge expired rate limit records:
```sql
DELETE FROM "RateLimit" WHERE "expiresAt" < NOW();
```

---

## 7. Remaining Risks & Threat Model Evaluation

| Risk Category | Threat Description | Likelihood | Impact | Built-in Mitigation | Operational Recommendation |
|---|---|---|---|---|---|
| **Multi-Tenancy** | Malicious tenant attempts cross-tenant record read/write | Negligible | Critical | Runtime Prisma client extension automatically injects `tenantId` on all 14 models and strips relation connect attacks. | Monitor `AuditLog` table for access anomalies. |
| **Inventory Integrity** | High-concurrency race condition causing negative inventory | Negligible | High | Two-layer protection: atomic decrement `updateMany({ where: { quantity: { gte: deduction } } })` + PostgreSQL DB check constraint. | Ensure migration `20261109070000` is deployed. |
| **Authentication** | Suspended user continues accessing workspace via cached token | Negligible | High | Multi-store invalidation purges `better_auth_session` and legacy sessions; `getAuthenticatedUser` redirects on `status !== 'ACTIVE'`. | None. |
| **Denial of Service** | Rapid brute-force invitation acceptance or asset flooding | Low | Medium | Distributed PostgreSQL sliding-window limiter on all server actions. | Configure periodic pruning of `RateLimit` table (Condition 3). |
| **File Storage** | Leaked direct Blob URL accessed without authentication | Low | Low | URL is randomized and never exposed to client; downloads proxied through `/api/assets/...`. | Evaluate private blob buckets for enterprise compliance. |

---

## 8. Final Release Decision

### Verdict: **READY AFTER SPECIFIC CONDITIONS**

### Detailed Determination Rationale:
The codebase of **Operant CMMS** has undergone extensive, rigorous security hardening. All technical vulnerabilities identified across Phases 1 through 4 and the post-remediation audit have been independently tested and verified as fixed.
- Tenant isolation is enforced programmatically at the ORM extension layer across all tenant models.
- Role-based authorization and work order state machines are enforced strictly server-side.
- Database integrity is backed by native constraints and atomic conditional updates.
- All server actions feature centralized Zod input boundary validation and distributed rate limiting.
- The build, type-check, and automated test suite (50/50 tests) are completely green.

The application is approved for production release **immediately upon fulfillment of the three deployment prerequisites** defined in Section 6:
1. Executing `npx prisma migrate deploy` over `DATABASE_URL_UNPOOLED`.
2. Verifying production secrets (`DATABASE_URL` with connection pooling, `BETTER_AUTH_SECRET`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`).
3. Configuring a periodic cleanup job for expired rows in the `RateLimit` table.

Once these three deployment steps are carried out in the production environment, the release is certified for live customer workloads.
