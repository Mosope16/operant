import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { redirect } from "next/navigation";
import { hasPermission, hasModuleAccess } from "./permissions";
import { ModuleKey } from "@/config/modules";

/**
 * Route/Action guard.
 * Throws an error or redirects if the user does not have the specified permission.
 */
export async function requirePermission(permission: string) {
  const user = await getAuthenticatedUser();
  
  if (!hasPermission(user, permission)) {
    redirect("/dashboard");
  }
  
  return user;
}

/**
 * Route/Action guard for module access.
 */
export async function requireModuleAccess(moduleKey: ModuleKey) {
  const user = await getAuthenticatedUser();
  
  if (!hasModuleAccess(user, moduleKey)) {
    redirect("/dashboard");
  }
  
  return user;
}
