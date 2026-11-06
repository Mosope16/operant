import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import LandingClient from "@/components/landing/LandingClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  if (user) {
    redirect("/dashboard");
  }

  return <LandingClient />;
}
