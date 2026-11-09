import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { StorageService } from "@/lib/services/storage.service";
import { assertRateLimit, __setTestRateLimitFailureMode, __resetTestRateLimits } from "@/lib/rate-limit";
import { GET as getAssetDocumentProxy } from "@/app/api/assets/[assetId]/documents/[documentId]/route";
import { GET as cleanupRateLimitsCron } from "@/app/api/cron/cleanup-rate-limits/route";
import {
  __setTestPrismaClient,
  getDatabaseConnectionDiagnostics,
} from "@/lib/db";
import {
  __setTestSessionUser,
  __setTestAuthSession,
  __setTestActiveTenantId,
  getSessionUser,
} from "@/lib/auth/session";
import {
  isPooledDatabaseUrl,
  validateEnvironment,
} from "@/lib/env";
import { uploadAssetDocumentAction } from "@/app/actions/assets";

test("FINAL PRODUCTION REMEDIATION & VERIFICATION MATRIX", async (suite) => {
  const originalEnv = { ...process.env };

  // ==========================================================================
  // PHASE A: Private Vercel Blob Integration & Orphaned Blob Cleanup
  // ==========================================================================
  await suite.test("PHASE A: Private Vercel Blob Integration & Orphan Cleanup", async (t) => {
    await t.test("1. Successful private upload explicitly specifies private access", async () => {
      let capturedOptions: any = null;
      StorageService.__setTestUploadHandler(async (filename, _file, access) => {
        capturedOptions = { filename, access };
        return `https://tenant-alpha.blob.vercel-storage.com/${filename}`;
      });

      try {
        const url = await StorageService.uploadFile("manuals/compressor.pdf", Buffer.from("pdf-content"), {
          access: "private",
          contentType: "application/pdf",
        });

        assert.equal(capturedOptions.access, "private");
        assert.equal(url, "https://tenant-alpha.blob.vercel-storage.com/manuals/compressor.pdf");
      } finally {
        StorageService.__setTestUploadHandler(null);
      }
    });

    await t.test("2. Outbound Blob URL strictly validates Vercel origin and blocks SSRF", () => {
      // Valid hosts
      assert.doesNotThrow(() => StorageService.validateBlobUrl("https://blob.vercel-storage.com/file.pdf"));
      assert.doesNotThrow(() => StorageService.validateBlobUrl("https://store-xyz.blob.vercel-storage.com/file.pdf"));

      // Invalid protocols
      assert.throws(() => StorageService.validateBlobUrl("http://store.blob.vercel-storage.com/file.pdf"), /HTTPS protocol is allowed/);
      assert.throws(() => StorageService.validateBlobUrl("file:///etc/passwd"), /HTTPS protocol is allowed/);
      assert.throws(() => StorageService.validateBlobUrl("ftp://store.blob.vercel-storage.com/file.pdf"), /HTTPS protocol is allowed/);

      // Embedded credentials
      assert.throws(() => StorageService.validateBlobUrl("https://admin:secret@store.blob.vercel-storage.com/file.pdf"), /Credentials embedded/);

      // Non-standard ports
      assert.throws(() => StorageService.validateBlobUrl("https://store.blob.vercel-storage.com:8080/file.pdf"), /Non-standard ports/);

      // Hostname bypass attempts
      assert.throws(() => StorageService.validateBlobUrl("https://evil.com/file.pdf"), /SSRF Protection/);
      assert.throws(() => StorageService.validateBlobUrl("https://blob.vercel-storage.com.evil.com/file.pdf"), /SSRF Protection/);
      assert.throws(() => StorageService.validateBlobUrl("https://169.254.169.254/latest/meta-data"), /SSRF Protection/);
    });

    await t.test("3. Upload success followed by database failure triggers orphaned blob cleanup", async () => {
      let deletedUrl: string | null = null;
      StorageService.__setTestUploadHandler(async (filename) => {
        return `https://tenant-alpha.blob.vercel-storage.com/test-orphan-${filename}`;
      });
      StorageService.__setTestDeleteHandler(async (url) => {
        deletedUrl = url;
        return true;
      });

      const mockUser: any = {
        id: "u-owner-1",
        email: "owner@alpha.com",
        tenantId: "tenant-alpha",
        role: "OWNER",
        status: "ACTIVE",
        permissions: ["assets:edit"],
      };
      __setTestSessionUser(mockUser);
      __setTestAuthSession({ user: { email: mockUser.email } });

      const mockDb: any = {
        asset: {
          findFirst: async () => ({ id: "ast-1", tenantId: "tenant-alpha" }),
        },
        assetDocument: {
          create: async () => {
            throw new Error("Simulated database failure during document record persistence");
          },
        },
      };
      __setTestPrismaClient(mockDb);

      try {
        const dummyFile = new File([Buffer.from("%PDF-1.4 sample data")], "schematic.pdf", {
          type: "application/pdf",
        });
        const formData = new FormData();
        formData.append("file", dummyFile);

        await assert.rejects(
          async () => {
            await uploadAssetDocumentAction("ast-1", formData);
          },
          /Simulated database failure/
        );

        // Verify the uploaded blob was deleted to prevent orphaned private storage costs
        assert.ok(deletedUrl, "Orphaned blob URL must be cleaned up on DB failure");
        assert.match(deletedUrl!, /tenant-alpha\.blob\.vercel-storage\.com\/test-orphan/);
      } finally {
        StorageService.__setTestUploadHandler(null);
        StorageService.__setTestDeleteHandler(null);
        __setTestPrismaClient(undefined);
        __setTestSessionUser(undefined);
        __setTestAuthSession(undefined);
      }
    });

    await t.test("4. StorageService.deleteFile deletes private objects", async () => {
      let deletedTarget: string | null = null;
      StorageService.__setTestDeleteHandler(async (url) => {
        deletedTarget = url;
        return true;
      });

      try {
        const target = "https://tenant-alpha.blob.vercel-storage.com/obsolete.pdf";
        await StorageService.deleteFile(target);
        assert.equal(deletedTarget, target);
      } finally {
        StorageService.__setTestDeleteHandler(null);
      }
    });
  });

  // ==========================================================================
  // PHASE B: Atomic Distributed Rate Limiting & Fail-Closed Protection
  // ==========================================================================
  await suite.test("PHASE B: Atomic Distributed Rate Limiting & Fail-Closed Protection", async (t) => {
    const rateLimitStore = new Map<string, { count: number; expiresAt: Date }>();
    const mockDbWithQueryRaw: any = {
      $queryRaw: async (_strings: TemplateStringsArray, ...values: any[]) => {
        const key = values[0];
        const newExpiresAt = values[1];
        const now = new Date();

        const existing = rateLimitStore.get(key);
        if (!existing || existing.expiresAt <= now) {
          const entry = { count: 1, expiresAt: newExpiresAt };
          rateLimitStore.set(key, entry);
          return [{ count: 1, expiresAt: new Date(newExpiresAt.getTime()) }];
        } else {
          const nextCount = existing.count + 1;
          existing.count = nextCount;
          return [{ count: nextCount, expiresAt: new Date(existing.expiresAt.getTime()) }];
        }
      },
    };
    __setTestPrismaClient(mockDbWithQueryRaw);

    try {
      await t.test("1. Enforces rate limits and allows requests within quota via atomic UPSERT", async () => {
        __resetTestRateLimits();
        rateLimitStore.clear();
        const bucket = "test-atomic-quota-bucket";

        const r1 = await assertRateLimit(bucket, 2, 60);
        assert.equal(r1.allowed, true);
        assert.equal(r1.remaining, 1);

        const r2 = await assertRateLimit(bucket, 2, 60);
        assert.equal(r2.allowed, true);
        assert.equal(r2.remaining, 0);

        await assert.rejects(
          async () => {
            await assertRateLimit(bucket, 2, 60);
          },
          /Rate limit exceeded for this action/
        );
      });

      await t.test("2. Rate limiter resets after time window expiration", async () => {
        __resetTestRateLimits();
        rateLimitStore.clear();
        const bucket = "test-reset-bucket";

        // 1-second window
        await assertRateLimit(bucket, 1, 1);
        await assert.rejects(async () => assertRateLimit(bucket, 1, 1), /Rate limit exceeded/);

        // Manually expire entry in test store to verify reset
        const entry = rateLimitStore.get(bucket);
        if (entry) {
          entry.expiresAt = new Date(Date.now() - 1000);
        }

        const fresh = await assertRateLimit(bucket, 1, 1);
        assert.equal(fresh.allowed, true);
      });

      await t.test("3. Concurrent requests cannot bypass configured quota", async () => {
        __resetTestRateLimits();
        rateLimitStore.clear();
        const bucket = "test-concurrency-bucket";
        const quota = 5;
        const concurrency = 15;

        let successful = 0;
        let rejected = 0;

        const tasks = Array.from({ length: concurrency }).map(async () => {
          try {
            await assertRateLimit(bucket, quota, 60);
            successful++;
          } catch (err: any) {
            if (err.message.includes("Rate limit exceeded")) {
              rejected++;
            } else {
              throw err;
            }
          }
        });

        await Promise.all(tasks);

        assert.equal(successful, quota, `Exactly ${quota} requests must succeed`);
        assert.equal(rejected, concurrency - quota, `Remaining ${concurrency - quota} requests must be blocked`);
      });

      await t.test("4. Fail-closed policy blocks requests when database times out or fails", async () => {
        __resetTestRateLimits();
        const bucket = "test-db-down-bucket";

        // Inject database timeout
        __setTestRateLimitFailureMode("timeout");
        await assert.rejects(
          async () => {
            await assertRateLimit(bucket, 10, 60);
          },
          /Rate limit service temporarily unavailable/
        );

        // Inject database connection failure
        __setTestRateLimitFailureMode("connection_error");
        await assert.rejects(
          async () => {
            await assertRateLimit(bucket, 10, 60);
          },
          /Rate limit service temporarily unavailable/
        );

        // Inject unexpected query error
        __setTestRateLimitFailureMode("none");
        mockDbWithQueryRaw.$queryRaw = async () => {
          throw new Error("Connection terminated unexpectedly by peer");
        };

        await assert.rejects(
          async () => {
            await assertRateLimit(bucket, 10, 60);
          },
          /Rate limit service temporarily unavailable/
        );
      });
    } finally {
      __setTestRateLimitFailureMode("none");
      __setTestPrismaClient(undefined);
    }
  });

  // ==========================================================================
  // PHASE C: Document Proxy Security & Header Hardening
  // ==========================================================================
  await suite.test("PHASE C: Document Proxy Security & Header Hardening", async (t) => {
    const mockAssetDoc = {
      id: "doc-1",
      assetId: "ast-1",
      name: "safety-manual.pdf",
      documentUrl: "https://my-store.blob.vercel-storage.com/safety-manual.pdf",
      mimeType: "application/pdf",
      size: 1024,
    };

    const authorizedUser: any = {
      id: "u-tech-1",
      email: "tech@alpha.com",
      tenantId: "tenant-alpha",
      status: "ACTIVE",
      role: "TECHNICIAN",
    };

    const crossTenantUser: any = {
      id: "u-attacker-1",
      email: "attacker@beta.com",
      tenantId: "tenant-beta",
      status: "ACTIVE",
      role: "TECHNICIAN",
    };

    const suspendedUser: any = {
      id: "u-suspended-1",
      email: "former-tech@alpha.com",
      tenantId: "tenant-alpha",
      status: "SUSPENDED",
      role: "TECHNICIAN",
    };

    const mockDb: any = {
      assetDocument: {
        findFirst: async ({ where }: any) => {
          if (
            where.id === "doc-1" &&
            where.assetId === "ast-1" &&
            where.asset?.tenantId === "tenant-alpha"
          ) {
            return mockAssetDoc;
          }
          return null;
        },
      },
    };
    __setTestPrismaClient(mockDb);

    try {
      // 1. Unauthenticated request -> 401
      __setTestSessionUser(null);
      __setTestAuthSession(null);
      const req1 = new NextRequest("http://localhost:3000/api/assets/ast-1/documents/doc-1");
      const res1 = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-1" }),
      });
      assert.equal(res1.status, 401);

      // 2. Suspended user -> 401 (suspended users have no active session)
      __setTestSessionUser(suspendedUser);
      __setTestAuthSession({ user: { email: suspendedUser.email } });
      const res2 = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-1" }),
      });
      assert.equal(res2.status, 401);

      // 3. Cross-tenant user -> 404 (does not reveal existence of other tenant's asset)
      __setTestSessionUser(crossTenantUser);
      __setTestAuthSession({ user: { email: crossTenantUser.email } });
      const res3 = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-1" }),
      });
      assert.equal(res3.status, 404);

      // 4. Authorized tenant user -> 200 with strict private cache and nosniff headers
      __setTestSessionUser(authorizedUser);
      __setTestAuthSession({ user: { email: authorizedUser.email } });
      StorageService.__setTestDownloadHandler(async () => ({
        statusCode: 200,
        stream: new ReadableStream({
          start(controller) {
            controller.enqueue(Buffer.from("%PDF-1.4 authorized content"));
            controller.close();
          },
        }),
        contentType: "application/pdf",
        size: 1024,
      }));

      const res4 = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-1" }),
      });
      assert.equal(res4.status, 200);
      assert.equal(res4.headers.get("Content-Type"), "application/pdf");
      assert.equal(res4.headers.get("X-Content-Type-Options"), "nosniff");
      assert.match(res4.headers.get("Cache-Control") || "", /private/);
      assert.match(res4.headers.get("Cache-Control") || "", /no-transform/);
      assert.match(res4.headers.get("Content-Disposition") || "", /filename="safety-manual\.pdf"/);

      // 5. Header injection defense: sanitize filenames with quotes or carriage returns
      const dirtyDoc = {
        ...mockAssetDoc,
        id: "doc-dirty",
        name: 'malicious\r\nSet-Cookie: evil=true"\n.pdf',
      };
      mockDb.assetDocument.findFirst = async () => dirtyDoc;

      const resDirty = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-dirty" }),
      });
      const disposition = resDirty.headers.get("Content-Disposition") || "";
      assert.ok(!disposition.includes("\r"), "Content-Disposition must not contain CR");
      assert.ok(!disposition.includes("\n"), "Content-Disposition must not contain LF");
      assert.equal(resDirty.headers.get("Set-Cookie"), null, "Filename CRLF must not inject an HTTP Set-Cookie response header");

      // 6. Oversized response protection: reject files claiming > 25MB
      const oversizedDoc = {
        ...mockAssetDoc,
        id: "doc-huge",
        size: 30 * 1024 * 1024, // 30MB
      };
      mockDb.assetDocument.findFirst = async () => oversizedDoc;

      const resOversized = await getAssetDocumentProxy(req1, {
        params: Promise.resolve({ assetId: "ast-1", documentId: "doc-huge" }),
      });
      assert.equal(resOversized.status, 413, "Files exceeding 25MB ceiling must return 413 Payload Too Large");
    } finally {
      StorageService.__setTestDownloadHandler(null);
      __setTestPrismaClient(undefined);
      __setTestSessionUser(undefined);
      __setTestAuthSession(undefined);
    }
  });

  // ==========================================================================
  // PHASE D: Serverless Database Connection Verification & Diagnostics
  // ==========================================================================
  await suite.test("PHASE D: Serverless Database Connection Verification & Diagnostics", async (t) => {
    await t.test("1. isPooledDatabaseUrl validates Neon pooled URLs", () => {
      assert.equal(
        isPooledDatabaseUrl("postgresql://user:pass@ep-cool-db-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"),
        true
      );
      assert.equal(
        isPooledDatabaseUrl("postgresql://user:pass@ep-cool-db.us-east-2.aws.neon.tech/neondb?sslmode=require"),
        false
      );
    });

    await t.test("2. validateEnvironment enforces Neon pooler in production runtime", () => {
      try {
        (process.env as any).NODE_ENV = "production";
        delete process.env.NEXT_PHASE;
        delete process.env.npm_lifecycle_event;
        delete process.env.ALLOW_DIRECT_DB_IN_PRODUCTION;

        // Direct non-pooled URL in production must fail validation
        process.env.DATABASE_URL = "postgresql://user:pass@ep-direct.us-east-2.aws.neon.tech/neondb?sslmode=require";
        process.env.NEON_AUTH_COOKIE_SECRET = "production_super_strong_secret_hex_value_1234567890abcdef";

        assert.throws(
          () => validateEnvironment(),
          /must use Neon connection pooler '-pooler\.'/
        );

        // Pooled URL in production succeeds
        process.env.DATABASE_URL = "postgresql://user:pass@ep-direct-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require";
        assert.doesNotThrow(() => validateEnvironment());
      } finally {
        process.env = originalEnv;
      }
    });

    await t.test("3. getDatabaseConnectionDiagnostics returns metrics without leaking credentials", async () => {
      const mockDb: any = {
        $queryRawUnsafe: async (_sql: string) => [{ result: 1 }],
      };
      __setTestPrismaClient(mockDb);

      try {
        const diag = await getDatabaseConnectionDiagnostics();
        assert.equal(diag.status, "healthy");
        assert.equal(typeof diag.maxPoolSize, "number");
        assert.equal(typeof diag.isPooled, "boolean");

        const diagJson = JSON.stringify(diag);
        assert.ok(!diagJson.includes("password"), "Diagnostics must never leak password");
        assert.ok(!diagJson.includes("postgres:"), "Diagnostics must never leak connection string");
      } finally {
        __setTestPrismaClient(undefined);
      }
    });
  });

  // ==========================================================================
  // PHASE E: Authentication & Multi-Tenant Workspace Switching Regression
  // ==========================================================================
  await suite.test("PHASE E: Authentication & Multi-Tenant Workspace Switching Regression", async () => {
    const userTenantAlpha: any = {
      id: "u-multi-alpha",
      email: "multi@example.com",
      tenantId: "tenant-alpha",
      status: "ACTIVE",
      role: "MANAGER",
      permissions: ["assets:read", "assets:edit"],
      createdAt: new Date("2026-01-01"),
    };

    const userTenantBeta: any = {
      id: "u-multi-beta",
      email: "multi@example.com",
      tenantId: "tenant-beta",
      status: "ACTIVE",
      role: "TECHNICIAN",
      permissions: ["workorders:read"],
      createdAt: new Date("2026-02-01"),
    };

    const allUsers = [userTenantAlpha, userTenantBeta];

    const mockDb: any = {
      user: {
        findFirst: async ({ where }: any) => {
          if (where.tenantId) {
            return (
              allUsers.find(
                (u) =>
                  u.email === where.email &&
                  u.tenantId === where.tenantId &&
                  (!where.status || u.status === where.status)
              ) || null
            );
          }
          return (
            allUsers.find(
              (u) => u.email === where.email && (!where.status || u.status === where.status)
            ) || null
          );
        },
      },
    };
    __setTestPrismaClient(mockDb);

    try {
      __setTestAuthSession({ user: { email: "multi@example.com" } });

      // 1. User with active workspace cookie set to Tenant Alpha resolves as Tenant Alpha
      __setTestSessionUser(undefined);
      __setTestActiveTenantId("tenant-alpha");
      const resolvedAlpha = await getSessionUser();
      assert.equal(resolvedAlpha?.tenantId, "tenant-alpha");
      assert.equal(resolvedAlpha?.role, "MANAGER");

      // 2. User switches active workspace cookie to Tenant Beta resolves as Tenant Beta
      __setTestActiveTenantId("tenant-beta");
      const resolvedBeta = await getSessionUser();
      assert.equal(resolvedBeta?.tenantId, "tenant-beta");
      assert.equal(resolvedBeta?.role, "TECHNICIAN");

      // 3. Stale / Non-existent workspace cookie safely falls back to first active workspace (Tenant Alpha)
      __setTestActiveTenantId("tenant-non-existent-999");
      const fallbackStale = await getSessionUser();
      assert.equal(fallbackStale?.tenantId, "tenant-alpha", "Must fall back to active workspace, never crash");

      // 4. Unauthorized workspace cookie (workspace user is NOT a member of) falls back to user's active workspace
      __setTestActiveTenantId("tenant-gamma-unauthorized");
      const fallbackUnauthorized = await getSessionUser();
      assert.equal(fallbackUnauthorized?.tenantId, "tenant-alpha", "Must never grant access to unjoined tenant");
    } finally {
      __setTestPrismaClient(undefined);
      __setTestSessionUser(undefined);
      __setTestAuthSession(undefined);
      __setTestActiveTenantId(undefined);
    }
  });

  // ==========================================================================
  // PHASE F: Scheduled Rate Limit Cleanup Cron Verification
  // ==========================================================================
  await suite.test("PHASE F: Scheduled Rate Limit Cleanup Cron Verification", async () => {
    process.env.CRON_SECRET = "super-secret-cron-token-1234567890abcdef";

    let deletedQueryArgs: any = null;
    const mockDb: any = {
      rateLimit: {
        deleteMany: async (args: any) => {
          deletedQueryArgs = args;
          return { count: 12 };
        },
      },
    };
    __setTestPrismaClient(mockDb);

    try {
      // 1. Missing Authorization header -> 401
      const reqNoAuth = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits");
      const resNoAuth = await cleanupRateLimitsCron(reqNoAuth);
      assert.equal(resNoAuth.status, 401);

      // 2. Incorrect token -> 401 (constant-time rejection)
      const reqWrongAuth = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
        headers: { Authorization: "Bearer wrong-token" },
      });
      const resWrongAuth = await cleanupRateLimitsCron(reqWrongAuth);
      assert.equal(resWrongAuth.status, 401);

      // 3. Valid Bearer CRON_SECRET -> 200 and prunes expired records
      const reqValid = new NextRequest("http://localhost:3000/api/cron/cleanup-rate-limits", {
        headers: { Authorization: `Bearer ${process.env.CRON_SECRET}` },
      });
      const resValid = await cleanupRateLimitsCron(reqValid);
      assert.equal(resValid.status, 200);

      const json = await resValid.json();
      assert.equal(json.success, true);
      assert.equal(json.deletedCount, 12);
      assert.ok(deletedQueryArgs?.where?.expiresAt?.lt, "Query must filter by expiresAt < NOW()");
    } finally {
      __setTestPrismaClient(undefined);
      process.env = originalEnv;
    }
  });
});
