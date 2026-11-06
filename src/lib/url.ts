import { headers } from "next/headers";

/**
 * Returns the fully qualified public base URL of the application.
 * Automatically resolves the host from incoming request headers (x-forwarded-host, host),
 * falling back to Vercel system environment variables (VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL),
 * NEXT_PUBLIC_APP_URL, BETTER_AUTH_URL, and lastly localhost.
 */
export async function getBaseUrl(explicitBaseUrl?: string): Promise<string> {
  if (explicitBaseUrl && !explicitBaseUrl.includes("localhost")) {
    return explicitBaseUrl.replace(/\/+$/, "");
  }

  // 1. Try reading live request headers if inside an active HTTP request context (Server Action, Route Handler)
  try {
    const headerList = await headers();
    const host = headerList.get("x-forwarded-host") || headerList.get("host");
    if (host) {
      const proto =
        headerList.get("x-forwarded-proto") ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
      return `${proto}://${host}`.replace(/\/+$/, "");
    }
  } catch {
    // Outside request context (e.g. background task or build-time prerendering)
  }

  // 2. Vercel deployment system environment variables (automatically injected by Vercel)
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_BRANCH_URL) {
    return `https://${process.env.VERCEL_BRANCH_URL}`.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, "");
  }

  // 3. User configured app URLs
  const customUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (customUrl) {
    const formatted = customUrl.startsWith("http") ? customUrl : `https://${customUrl}`;
    if (!formatted.includes("localhost") || process.env.NODE_ENV === "development") {
      return formatted.replace(/\/+$/, "");
    }
  }

  // 4. BETTER_AUTH_URL fallback
  if (process.env.BETTER_AUTH_URL) {
    const formatted = process.env.BETTER_AUTH_URL.startsWith("http")
      ? process.env.BETTER_AUTH_URL
      : `https://${process.env.BETTER_AUTH_URL}`;
    return formatted.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

