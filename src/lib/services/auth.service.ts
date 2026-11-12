import { cache } from "react";
import { User } from "@prisma/client";
import { getSessionUser } from "../auth/session";
import { redirect } from "next/navigation";

/**
 * Resolves the current session to a local Operant User record.
 * Redirects to /signin if no active session or account is inactive.
 * Wrapped in React cache to deduplicate across OrgLayout and page components.
 */
export const getAuthenticatedUser = cache(async (): Promise<User> => {
  const user = await getSessionUser();
  
  if (!user) {
    redirect("/signin");
  }

  if (user.status !== "ACTIVE") {
    redirect("/signin?error=inactive");
  }

  return user;
});
