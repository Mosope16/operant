import type { User } from "@prisma/client";
import { MODULE_REGISTRY, ModuleKey } from "@/config/modules";

/**
 * Checks if a user has a specific permission.
 * Owners bypass permission checks.
 */
export function hasPermission(user: User, permission: string): boolean {
  if (user.role === "OWNER") {
    return true;
  }
  
  return user.permissions.includes(permission);
}

/**
 * Checks if a user has view access to a module.
 * Takes into account if the module is enabled system-wide.
 */
export function hasModuleAccess(user: User, moduleKey: ModuleKey): boolean {
  const moduleDef = MODULE_REGISTRY[moduleKey];
  
  if (!moduleDef || !moduleDef.enabled) {
    return false;
  }

  return hasPermission(user, moduleDef.viewPermission);
}


