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
  
  if (!user) {
    redirect("/signin");
  }
  
  if (!hasPermission(user, permission)) {
    // We could throw an error, but redirecting to unauthorized or dashboard is safer
    throw new Error(`Unauthorized: Missing permission ${permission}`);
  }
  
  return user;
}

/**
 * Route/Action guard for module access.
 */
export async function requireModuleAccess(moduleKey: ModuleKey) {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    redirect("/signin");
  }
  
  if (!hasModuleAccess(user, moduleKey)) {
    throw new Error(`Unauthorized: Module ${moduleKey} is disabled or access denied`);
  }
  
  return user;
}
