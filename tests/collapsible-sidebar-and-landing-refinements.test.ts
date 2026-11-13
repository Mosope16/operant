import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasModuleAccess } from "../src/lib/auth/permissions";
import type { User } from "@prisma/client";

type Role = "OWNER" | "ADMIN" | "MANAGER" | "TECHNICIAN" | "REQUESTER";

describe("COLLAPSIBLE SIDEBAR & LANDING REFINEMENTS SUITE", () => {
  describe("1. Landing Page Hero KPI Preview Refinements", () => {
    const previewFile = path.resolve(process.cwd(), "src/components/landing/ProductPreview.tsx");
    const previewCode = fs.readFileSync(previewFile, "utf-8");

    test("enforces responsive 2-column, 2-row grid and removes cramped 4-column layout", () => {
      // Must use a 2-column grid and NOT activate 4 columns at xl
      assert.match(
        previewCode,
        /grid grid-cols-1 sm:grid-cols-2 gap-3/,
        "Must use responsive 2-column grid layout"
      );
      assert.doesNotMatch(
        previewCode,
        /xl:grid-cols-4/,
        "Must not use xl:grid-cols-4 which cramped cards on 1366px screens"
      );
    });

    test("contains all four required KPI metrics with tabular numerals", () => {
      assert.match(previewCode, /94\.8%/, "Must display 94.8% uptime in progress indicator");
      assert.match(previewCode, /342/, "Must display 342 total assets");
      assert.match(previewCode, /18/, "Must display 18 open work orders");
      assert.match(previewCode, /12/, "Must display 12 upcoming PMs");
      assert.match(previewCode, /tabular-nums/, "Must enforce tabular numerals for stable numeric alignment");
    });

    test("ensures single clear presentation of uptime without duplicate percentage text in JSX", () => {
      // Count JSX rendered occurrences of 94.8%
      const jsxMatches = previewCode.match(/>\s*94\.8%\s*</g) || [];
      assert.equal(
        jsxMatches.length,
        1,
        "94.8% should only appear once inside the circular indicator, not duplicated in the card"
      );
    });
  });

  describe("2. About Page Operant HQ Placeholder Removal", () => {
    const aboutFile = path.resolve(process.cwd(), "src/app/about/page.tsx");
    const aboutCode = fs.readFileSync(aboutFile, "utf-8");

    test("completely eliminates the Operant HQ placeholder card and empty column", () => {
      assert.doesNotMatch(
        aboutCode,
        /Operant HQ/,
        "Must not contain 'Operant HQ' placeholder text"
      );
      assert.doesNotMatch(
        aboutCode,
        /md:grid-cols-2/,
        "Must not leave an awkward 2-column grid with an empty half"
      );
    });

    test("preserves exact Our Mission heading and mission copy in clean editorial layout", () => {
      assert.match(aboutCode, /Our Mission/, "Must preserve 'Our Mission' heading");
      assert.match(
        aboutCode,
        /For too long, CMMS systems have been bloated/,
        "Must preserve first mission paragraph"
      );
      assert.match(
        aboutCode,
        /We['’&apos;]+re building Operant to change that/,
        "Must preserve second mission paragraph"
      );
      assert.match(aboutCode, /Join our mission/, "Must preserve 'Join our mission' section");
    });
  });

  describe("3. Collapsible Sidebar Implementation & Persistence", () => {
    const layoutFile = path.resolve(process.cwd(), "src/app/(app)/layout.tsx");
    const clientFile = path.resolve(process.cwd(), "src/app/(app)/AppLayoutClient.tsx");
    const navFile = path.resolve(process.cwd(), "src/app/(app)/AppNavigation.tsx");

    const layoutCode = fs.readFileSync(layoutFile, "utf-8");
    const clientCode = fs.readFileSync(clientFile, "utf-8");
    const navCode = fs.readFileSync(navFile, "utf-8");

    test("implements server-side cookie reading for zero-flash hydration", () => {
      assert.match(
        layoutCode,
        /cookieStore\.get\("operant_sidebar_collapsed"\)/,
        "Must read operant_sidebar_collapsed cookie on the server"
      );
      assert.match(
        clientCode,
        /localStorage\.getItem\(STORAGE_KEY\)/,
        "Must sync with localStorage on client mount"
      );
      assert.match(
        clientCode,
        /document\.cookie = `\${STORAGE_KEY}=/,
        "Must persist updated state to cookie on toggle"
      );
    });

    test("enforces exact target widths for expanded (240px) and collapsed (72px) states", () => {
      assert.match(clientCode, /w-\[240px\]/, "Expanded sidebar must target 240px width");
      assert.match(clientCode, /w-\[72px\]/, "Collapsed sidebar must target 72px width");
      assert.match(
        clientCode,
        /transition-\[width\] duration-200/,
        "Must include smooth 200ms width transition"
      );
      assert.match(
        clientCode,
        /motion-reduce:transition-none/,
        "Must respect prefers-reduced-motion"
      );
    });

    test("includes accessible toggle button with PanelLeftClose and PanelLeftOpen", () => {
      assert.match(clientCode, /PanelLeftClose/, "Must use PanelLeftClose icon when expanded");
      assert.match(clientCode, /PanelLeftOpen/, "Must use PanelLeftOpen icon when collapsed");
      assert.match(clientCode, /Collapse sidebar/, "Must provide accessible label for collapse action");
      assert.match(clientCode, /Expand sidebar/, "Must provide accessible label for expand action");
      assert.match(clientCode, /TooltipContent/, "Must provide tooltips for controls");
    });

    test("supports keyboard shortcut interaction (Ctrl+B / Cmd+B)", () => {
      assert.match(
        clientCode,
        /\(e\.metaKey \|\| e\.ctrlKey\) && e\.key\.toLowerCase\(\) === "b"/,
        "Must support Ctrl+B or Cmd+B keyboard shortcut to toggle sidebar"
      );
    });

    test("renders tooltips for navigation items only when collapsed", () => {
      assert.match(
        navCode,
        /isCollapsed\s*\?\s*"justify-center w-10 h-10 mx-auto"\s*:\s*"gap-3 px-3 h-9/,
        "Must center navigation icons consistently in collapsed state"
      );
      assert.match(
        navCode,
        /<TooltipContent side="right"/,
        "Must provide right-aligned tooltips for navigation items in collapsed state"
      );
    });

    test("preserves all role-specific module access across all 5 roles", () => {
      const roles: Role[] = ["OWNER", "ADMIN", "MANAGER", "TECHNICIAN", "REQUESTER"];

      for (const role of roles) {
        const mockUser = {
          id: `user-${role.toLowerCase()}`,
          email: `${role.toLowerCase()}@example.com`,
          role,
          tenantId: "tenant-1",
        } as User;

        const canAccessDashboard = hasModuleAccess(mockUser, "dashboard");
        const canAccessWorkspace = hasModuleAccess(mockUser, "workspace");
        const canAccessReports = hasModuleAccess(mockUser, "reports");

        // Dashboard is accessible to all roles
        assert.equal(canAccessDashboard, true, `Role ${role} must have dashboard access`);

        // Workspace settings are restricted to OWNER and ADMIN
        if (role === "OWNER" || role === "ADMIN") {
          assert.equal(canAccessWorkspace, true, `Role ${role} must have workspace access`);
          assert.equal(canAccessReports, true, `Role ${role} must have reports access`);
        } else {
          assert.equal(canAccessWorkspace, false, `Role ${role} must NOT have workspace access`);
        }

        // Requester cannot access reports
        if (role === "REQUESTER") {
          assert.equal(canAccessReports, false, "REQUESTER must NOT have reports access");
        }
      }
    });
  });
});
