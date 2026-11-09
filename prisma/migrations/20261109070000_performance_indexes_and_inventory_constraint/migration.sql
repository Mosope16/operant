-- =============================================================================
-- Migration: 20261109070000_performance_indexes_and_inventory_constraint
-- Purpose:
--   1. Create composite indexes for high-frequency queries (NEW-PERF-01)
--   2. Add non-negative check constraint on InventoryItem.quantity (NEW-DATA-01)
--   3. Add RateLimit table for distributed serverless rate limiting (NEW-OPS-01)
-- =============================================================================

-- 1. High-Frequency Composite Indexes (NEW-PERF-01)
CREATE INDEX IF NOT EXISTS "MaintenancePlan_tenantId_isActive_nextDueDate_idx" 
  ON "MaintenancePlan"("tenantId", "isActive", "nextDueDate");

CREATE INDEX IF NOT EXISTS "MaintenanceRequest_tenantId_status_idx" 
  ON "MaintenanceRequest"("tenantId", "status");

CREATE INDEX IF NOT EXISTS "MaintenanceRequest_tenantId_createdAt_idx" 
  ON "MaintenanceRequest"("tenantId", "createdAt");

CREATE INDEX IF NOT EXISTS "WorkOrder_tenantId_dueDate_idx" 
  ON "WorkOrder"("tenantId", "dueDate");

CREATE INDEX IF NOT EXISTS "WorkOrder_tenantId_scheduledDate_idx" 
  ON "WorkOrder"("tenantId", "scheduledDate");

CREATE INDEX IF NOT EXISTS "WorkOrder_tenantId_createdAt_idx" 
  ON "WorkOrder"("tenantId", "createdAt");

CREATE INDEX IF NOT EXISTS "InventoryItem_tenantId_quantity_idx" 
  ON "InventoryItem"("tenantId", "quantity");

CREATE INDEX IF NOT EXISTS "AuditLog_tenantId_createdAt_idx" 
  ON "AuditLog"("tenantId", "createdAt");

-- 2. Database-level Check Constraint on Inventory Quantity (NEW-DATA-01)
ALTER TABLE "InventoryItem" 
  ADD CONSTRAINT "chk_inventory_quantity_non_negative" 
  CHECK ("quantity" >= 0);

-- 3. RateLimit Table for Distributed Serverless Rate Limiting (NEW-OPS-01)
CREATE TABLE IF NOT EXISTS "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

CREATE INDEX IF NOT EXISTS "RateLimit_expiresAt_idx" 
  ON "RateLimit"("expiresAt");
