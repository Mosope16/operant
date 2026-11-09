import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { validateFileMagicBytes } from "../src/lib/validation/files";
import {
  createAssetSchema,
  createWorkOrderSchema,
  completeWorkOrderSchema,
  createInventoryItemSchema,
  adjustStockSchema,
  toggleChecklistSchema,
} from "../src/lib/validation/schemas";
import { getDatabaseConnectionString, getAuthSecret, validateEnvironment } from "../src/lib/env";
import { AssetService } from "../src/lib/services/asset.service";
import { ReportsService } from "../src/lib/services/reports.service";
import { __setTestPrismaClient } from "../src/lib/db";
import { __setTestSessionUser, __setTestAuthSession, __setTestActiveTenantId } from "../src/lib/auth/session";

// --------------------------------------------------------------------------
// Phase 4 Remediation Test Suite
// --------------------------------------------------------------------------

test("1. FILE-01: validateFileMagicBytes rejects dangerous executable signatures", () => {
  // Windows MZ header (.exe / .dll)
  const mzBuffer = Buffer.from([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00]);
  assert.equal(
    validateFileMagicBytes(mzBuffer, "application/pdf"),
    false,
    "Windows MZ executable disguised as PDF must be rejected"
  );

  // Linux ELF header
  const elfBuffer = Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01]);
  assert.equal(
    validateFileMagicBytes(elfBuffer, "image/png"),
    false,
    "Linux ELF binary disguised as PNG must be rejected"
  );

  // macOS Mach-O header
  const machBuffer = Buffer.alloc(16);
  machBuffer.writeUInt32BE(0xfeedface, 0);
  assert.equal(
    validateFileMagicBytes(machBuffer, "application/pdf"),
    false,
    "Mach-O binary disguised as PDF must be rejected"
  );

  // Shell script with shebang
  const shellBuffer = Buffer.from("#!/bin/bash\nrm -rf /\n");
  assert.equal(
    validateFileMagicBytes(shellBuffer, "application/pdf"),
    false,
    "Shell script disguised as PDF must be rejected"
  );
});

test("2. FILE-01: validateFileMagicBytes rejects MIME-spoofed content", () => {
  // Plain text claimed as PDF
  const textBuffer = Buffer.from("Hello world, this is a plain text file.");
  assert.equal(
    validateFileMagicBytes(textBuffer, "application/pdf"),
    false,
    "Plain text disguised as PDF must be rejected"
  );

  // Fake JPEG (corrupted header)
  const fakeJpg = Buffer.from([0x00, 0x01, 0x02, 0x03, 0x04]);
  assert.equal(
    validateFileMagicBytes(fakeJpg, "image/jpeg"),
    false,
    "Invalid JPEG signature must be rejected"
  );

  // Buffer too short (< 4 bytes)
  const shortBuffer = Buffer.from([0x25, 0x50]);
  assert.equal(
    validateFileMagicBytes(shortBuffer, "application/pdf"),
    false,
    "Short truncated buffer must be rejected"
  );
});

test("3. FILE-01: validateFileMagicBytes accepts authentic file signatures", () => {
  // Valid PDF header (%PDF-1.7)
  const pdfBuffer = Buffer.from("%PDF-1.7\n%some content...");
  assert.equal(validateFileMagicBytes(pdfBuffer, "application/pdf"), true, "Valid PDF must pass");

  // Valid PNG header (\x89PNG\r\n\x1a\n)
  const pngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.equal(validateFileMagicBytes(pngBuffer, "image/png"), true, "Valid PNG must pass");

  // Valid JPEG header (FF D8 FF)
  const jpgBuffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
  assert.equal(validateFileMagicBytes(jpgBuffer, "image/jpeg"), true, "Valid JPEG must pass");

  // Valid WebP header (RIFF....WEBP)
  const webpBuffer = Buffer.alloc(16);
  webpBuffer.write("RIFF", 0, "ascii");
  webpBuffer.write("WEBP", 8, "ascii");
  assert.equal(validateFileMagicBytes(webpBuffer, "image/webp"), true, "Valid WEBP must pass");
});

test("4. FILE-03: Zod schemas enforce strict validation on server action inputs", () => {
  // createInventoryItemSchema rejects missing required fields and negative quantities
  assert.throws(
    () => createInventoryItemSchema.parse({ partNumber: "", name: "" }),
    /Part number is required/i,
    "Missing partNumber must fail"
  );

  assert.throws(
    () => createInventoryItemSchema.parse({ partNumber: "P-1", name: "Valve", quantity: -5 }),
    /cannot be negative/i,
    "Negative quantity must fail"
  );

  // adjustStockSchema rejects zero adjustment and invalid transaction types
  assert.throws(
    () => adjustStockSchema.parse({ inventoryItemId: "item-1", quantityChange: 0, transactionType: "RESTOCK" }),
    /cannot be zero/i,
    "Zero adjustment must fail"
  );

  // toggleChecklistSchema strictly checks boolean and non-empty ID
  assert.throws(
    () => toggleChecklistSchema.parse({ itemId: "", isCompleted: true }),
    /Checklist item ID is required/i,
    "Empty checklist item ID must fail"
  );

  // completeWorkOrderSchema rejects negative actualCost and negative laborHours
  assert.throws(
    () => completeWorkOrderSchema.parse({ workOrderId: "wo-1", actualCost: -50 }),
    /cannot be negative/i,
    "Negative actualCost must fail"
  );

  // Valid schemas pass cleanly
  const validInv = createInventoryItemSchema.parse({
    partNumber: "FLT-001",
    name: "Oil Filter",
    quantity: "10",
    minimumQuantity: "2",
    unitCost: "25.50",
  });
  assert.equal(validInv.quantity, 10);
  assert.equal(validInv.unitCost, 25.5);
});

test("5. PERF-02: Schema contains high-frequency composite indexes", () => {
  const schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma");
  const schemaContent = fs.readFileSync(schemaPath, "utf-8");

  // WorkOrder composite indexes
  assert.ok(
    schemaContent.includes("@@index([tenantId, dueDate])"),
    "WorkOrder must have index on [tenantId, dueDate]"
  );
  assert.ok(
    schemaContent.includes("@@index([tenantId, scheduledDate])"),
    "WorkOrder must have index on [tenantId, scheduledDate]"
  );
  assert.ok(
    schemaContent.includes("@@index([tenantId, createdAt])"),
    "WorkOrder must have index on [tenantId, createdAt]"
  );

  // MaintenancePlan composite index
  assert.ok(
    schemaContent.includes("@@index([tenantId, isActive, nextDueDate])"),
    "MaintenancePlan must have index on [tenantId, isActive, nextDueDate]"
  );

  // AuditLog composite index
  assert.ok(
    schemaContent.includes("@@index([tenantId, createdAt])"),
    "AuditLog must have index on [tenantId, createdAt]"
  );

  // InventoryItem composite index
  assert.ok(
    schemaContent.includes("@@index([tenantId, quantity])"),
    "InventoryItem must have index on [tenantId, quantity]"
  );
});

test("6. PERF-01: AssetService.getAssets enforces bounded query limits and pagination", async () => {
  let capturedQueryOptions: any = null;

  const mockDb: any = {
    asset: {
      async findMany(options: any) {
        capturedQueryOptions = options;
        return [];
      },
    },
  };

  __setTestPrismaClient(mockDb);

  // Query with default limit
  await AssetService.getAssets("tenant-perf-test");
  assert.ok(capturedQueryOptions, "findMany must be called");
  assert.equal(capturedQueryOptions.take, 100, "Default query limit must be 100 (bounded)");
  assert.equal(capturedQueryOptions.skip, 0, "Default skip must be 0");

  // Query with explicit page and limit
  await AssetService.getAssets("tenant-perf-test", { page: 3, limit: 25 });
  assert.equal(capturedQueryOptions.take, 25, "Explicit limit must be respected");
  assert.equal(capturedQueryOptions.skip, 50, "Page 3 with limit 25 must skip 50");

  // Query with excessively large limit is capped
  await AssetService.getAssets("tenant-perf-test", { limit: 1000 });
  assert.equal(capturedQueryOptions.take, 250, "Limit exceeding 250 must be capped at 250");
});

test("7. PERF-01: ReportsService.getComprehensiveReportData uses SQL counts and bounded exports", async () => {
  const countCalls: any[] = [];
  const findManyCalls: any[] = [];

  const mockDb: any = {
    asset: {
      async count(opts: any) {
        countCalls.push({ model: "asset", opts });
        return 42;
      },
      async findMany(opts: any) {
        findManyCalls.push({ model: "asset", opts });
        return [];
      },
    },
    assetCategory: {
      async findMany(opts: any) {
        findManyCalls.push({ model: "assetCategory", opts });
        return [{ id: "cat-1", name: "HVAC", _count: { assets: 10 } }];
      },
    },
    workOrder: {
      async count(opts: any) {
        countCalls.push({ model: "workOrder", opts });
        return 20;
      },
      async findMany(opts: any) {
        findManyCalls.push({ model: "workOrder", opts });
        return [];
      },
    },
    maintenanceRecord: {
      async findMany(opts: any) {
        findManyCalls.push({ model: "maintenanceRecord", opts });
        return [];
      },
    },
    inventoryItem: {
      async findMany(opts: any) {
        findManyCalls.push({ model: "inventoryItem", opts });
        return [];
      },
    },
  };

  __setTestPrismaClient(mockDb);
  __setTestSessionUser({
    id: "user-admin",
    tenantId: "tenant-perf",
    email: "admin@perf.com",
    role: "ADMIN",
    status: "ACTIVE",
    permissions: ["reports.view"],
  } as any);

  const report = await ReportsService.getComprehensiveReportData();

  // Verify counts were used rather than loading all assets into memory
  assert.ok(countCalls.some((c) => c.model === "asset"), "Asset count query must be executed");
  assert.ok(countCalls.some((c) => c.model === "workOrder"), "WorkOrder count query must be executed");

  // Verify export queries are bounded with take
  const assetExport = findManyCalls.find((c) => c.model === "asset");
  assert.ok(assetExport?.opts?.take <= 500, "Asset export query must be bounded by take");

  const workOrderExport = findManyCalls.find((c) => c.model === "workOrder" && c.opts?.take <= 500);
  assert.ok(workOrderExport, "WorkOrder export query must be bounded by take");

  assert.equal(report.metrics.totalAssets, 42);
  assert.equal(report.metrics.totalWorkOrders, 20);
});

test("8. OPS-01: Environment validator detects missing or insecure secrets", () => {
  const originalEnv = { ...process.env };

  try {
    // In development mode, fallbacks are permitted
    (process.env as any).NODE_ENV = "development";
    delete process.env.DATABASE_URL;
    delete process.env.NEON_AUTH_COOKIE_SECRET;
    delete process.env.BETTER_AUTH_SECRET;

    assert.doesNotThrow(() => validateEnvironment(), "Development mode should not fail-fast");
    assert.ok(getDatabaseConnectionString().includes("localhost"), "Dev database URL fallback works");
    assert.ok(getAuthSecret().includes("development-secret"), "Dev secret fallback works");

    // In production runtime, missing or placeholder secrets must throw fatal error
    (process.env as any).NODE_ENV = "production";
    delete process.env.NEXT_PHASE;
    delete process.env.npm_lifecycle_event;

    process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/neondb?sslmode=disable";
    process.env.NEON_AUTH_COOKIE_SECRET = "development-secret-minimum-32-chars-long-placeholder";

    assert.throws(
      () => validateEnvironment(),
      /FATAL CONFIG ERROR/i,
      "Placeholder secrets in production must throw a fatal error"
    );

    assert.throws(
      () => getDatabaseConnectionString(),
      /FATAL: DATABASE_URL/i,
      "Insecure database URL in production runtime must throw"
    );

    assert.throws(
      () => getAuthSecret(),
      /FATAL: NEON_AUTH_COOKIE_SECRET/i,
      "Insecure secret in production runtime must throw"
    );

    // Valid production secrets succeed
    process.env.DATABASE_URL = "postgresql://prod_user:strong_password@ep-prod-db-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require";
    process.env.NEON_AUTH_COOKIE_SECRET = "production_super_strong_secret_hex_value_1234567890abcdef";

    assert.doesNotThrow(() => validateEnvironment(), "Valid production configuration must succeed");
    assert.equal(getDatabaseConnectionString(), process.env.DATABASE_URL);
    assert.equal(getAuthSecret(), process.env.NEON_AUTH_COOKIE_SECRET);
  } finally {
    process.env = originalEnv;
  }
});
