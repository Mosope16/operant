import { prisma as globalDb } from "@/lib/db";
import { createHash } from "crypto";
import { AcceptInviteClient } from "@/components/team/AcceptInviteClient";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth/session";

export default async function AcceptInvitePage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const rawToken = searchParams.token;

  if (!rawToken || typeof rawToken !== "string") {
    return <ErrorState message="Invalid or missing invitation link." />;
  }

  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  const invitation = await globalDb.invitation.findUnique({
    where: { tokenHash },
    include: { tenant: true },
  });

  if (!invitation) {
    return <ErrorState message="This invitation does not exist." />;
  }

  if (invitation.status !== "PENDING") {
    return <ErrorState message="This invitation has already been accepted or revoked." />;
  }

  if (invitation.expiresAt < new Date()) {
    // We could lazily mark it expired here, but we also do it in the action
    return <ErrorState message="This invitation has expired. Please ask your administrator for a new link." />;
  }

  // Check if current user is already authenticated in Neon Auth
  const { data: session } = await getAuthSession();
  const currentUserEmail = session?.user?.email?.toLowerCase();
  const isAlreadySignedIn = !!currentUserEmail && currentUserEmail === invitation.email.toLowerCase();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center lg:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <div className="relative hidden h-full flex-col bg-muted p-10 text-foreground border-r border-border lg:flex">
        <div className="absolute inset-0 bg-muted" />
        <div className="relative z-20 flex items-center text-lg font-medium text-emerald-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-2 h-6 w-6"
          >
            <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
          </svg>
          Operant
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              &ldquo;Operant connects your team, your assets, and your maintenance workflows in one seamless platform.&rdquo;
            </p>
          </blockquote>
        </div>
      </div>
      <div className="flex flex-col items-center p-4 lg:p-8 w-full">
        {/* Mobile branding */}
        <div className="mb-8 flex flex-col items-center justify-center lg:hidden space-y-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10 text-emerald-500"
          >
            <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
          </svg>
          <span className="text-xl font-semibold text-emerald-600">Operant</span>
        </div>
        <AcceptInviteClient 
          token={rawToken} 
          email={invitation.email} 
          role={invitation.role} 
          tenantName={invitation.tenant.name}
          isAlreadySignedIn={isAlreadySignedIn}
          sessionName={session?.user?.name || ""}
        />
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="container relative min-h-screen flex items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px] text-center">
        <div className="text-destructive font-semibold">Invitation Error</div>
        <p className="text-muted-foreground">{message}</p>
        <Link href="/signin" className="text-emerald-600 hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
