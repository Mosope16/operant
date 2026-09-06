"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { resendInvitationAction, revokeInvitationAction } from "@/app/actions/team";
import { useRouter } from "next/navigation";

export function PendingInvitationActions({ invitationId }: { invitationId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleResend = () => {
    startTransition(async () => {
      try {
        await resendInvitationAction(invitationId);
        alert("Invitation resent!");
      } catch (err: any) {
        alert(err.message || "Failed to resend invitation.");
      }
    });
  };

  const handleRevoke = () => {
    startTransition(async () => {
      try {
        await revokeInvitationAction(invitationId);
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to revoke invitation.");
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleResend} disabled={isPending}>
        Resend
      </Button>
      <Button variant="ghost" size="sm" onClick={handleRevoke} disabled={isPending} className="text-destructive hover:text-destructive">
        Revoke
      </Button>
    </div>
  );
}
