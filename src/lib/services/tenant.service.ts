import { getAuthenticatedUser } from "./auth.service";
import { getTenantDb } from "@/lib/db";
import { User, UserRole } from "@prisma/client";
import { cache } from "react";

export type TenantContext = {
  user: User;
  tenantId: string;
  db: ReturnType<typeof getTenantDb>;
};

/**
 * Retrieves the fully validated tenant context for the current request.
 * Enforces that the user is authenticated, has an active local record,
 * and belongs to an organization.
 * 
 * Cached per request so that multiple service calls within the same request lifecycle
 * share the exact same authenticated context without redundant lookups.
 */
export const getTenantContext: () => Promise<TenantContext> = cache(
  async function getTenantContext(): Promise<TenantContext> {
    const user = await getAuthenticatedUser();
    const db = getTenantDb(user.tenantId);

    return {
      user,
      tenantId: user.tenantId,
      db,
    };
  }
);

/**
 * Helper to assert minimum role permissions
 */
export function requirePermission(user: User, allowedRoles: UserRole[]) {
  if (!allowedRoles.includes(user.role)) {
    throw new Error(`Forbidden: Requires one of [${allowedRoles.join(", ")}]`);
  }
}
