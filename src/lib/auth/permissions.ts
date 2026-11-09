import type { User } from "@prisma/client";
import { MODULE_REGISTRY, ModuleKey, ROLE_PERMISSION_TEMPLATES } from "@/config/modules";

/**
 * Checks if a user has a specific permission.
 * Owners bypass permission checks.
 * Fallbacks to role permission template if user.permissions is unpopulated.
 */
export function hasPermission(user: User, permission: string): boolean {
  if (user.role === "OWNER") {
    return true;
  }
  
  const userPermissions = (user.permissions && user.permissions.length > 0)
    ? user.permissions
    : (ROLE_PERMISSION_TEMPLATES[user.role as keyof typeof ROLE_PERMISSION_TEMPLATES] as readonly string[] || []);

  return userPermissions.includes(permission);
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


