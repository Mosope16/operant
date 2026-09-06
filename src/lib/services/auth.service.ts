import { User } from "@prisma/client";
import { getSessionUser } from "../auth/session";

/**
 * Resolves the current session to a local Operant User record.
 */
export async function getAuthenticatedUser(): Promise<User> {
  const user = await getSessionUser();
  
  if (!user) {
    throw new Error("Unauthorized: No active session");
  }

  if (user.status !== "ACTIVE") {
    throw new Error("Unauthorized: User account is not active.");
  }

  return user;
}
