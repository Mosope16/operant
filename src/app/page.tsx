// import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import LandingClient from "@/components/landing/LandingClient";

export default async function HomePage() {
  // If user is logged in, push them into their active organization dashboard
  // TODO: Implement getAuthenticatedUser session check here

  return <LandingClient />;
}
