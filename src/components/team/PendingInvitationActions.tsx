"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { resendInvitationAction, revokeInvitationAction } from "@/app/actions/team";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Copy, Loader2, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

export function PendingInvitationActions({ invitationId }: { invitationId: string }) {
  const [isPending, startTransition] = useTransition();
  const [resendInfo, setResendInfo] = useState<{
    inviteLink: string;
    emailSent: boolean;
    emailError?: string | null;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  const handleResend = () => {
    startTransition(async () => {
      try {
        const res = await resendInvitationAction(invitationId);
        if (res && res.inviteLink) {
          setResendInfo({
            inviteLink: res.inviteLink,
            emailSent: !!res.emailSent,
            emailError: res.emailError,
          });
          try {
            await navigator.clipboard.writeText(res.inviteLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          } catch {
            // clipboard write may be denied if page not focused
          }
        }
      } catch (err: any) {
        alert(err.message || "Failed to resend invitation.");
      }
    });
  };

  const handleCopy = async () => {
    if (!resendInfo?.inviteLink) return;
    try {
      await navigator.clipboard.writeText(resendInfo.inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleRevoke = () => {
    if (!confirm("Are you sure you want to revoke this invitation?")) return;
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
    <>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleResend} disabled={isPending} className="gap-1.5">
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Resend / Link
        </Button>
        <Button variant="ghost" size="sm" onClick={handleRevoke} disabled={isPending} className="text-destructive hover:text-destructive">
          Revoke
        </Button>
      </div>

      <Dialog open={!!resendInfo} onOpenChange={(open) => !open && setResendInfo(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
              <DialogTitle>Invitation Refreshed</DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {resendInfo?.emailSent ? (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-2.5 rounded-md border border-emerald-500/20">
                ✅ A fresh invitation email was dispatched successfully.
              </div>
            ) : resendInfo?.emailError ? (
              <div className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 p-2.5 rounded-md border border-amber-500/20">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Email notice: </span>
                  <span>{resendInfo.emailError}</span>
                  <div className="mt-1 text-[11px] opacity-90">Please share the refreshed link manually below.</div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                The invitation token was refreshed.
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="resendLink" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Direct Invite Link (Expires in 7 days)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="resendLink"
                  readOnly
                  value={resendInfo?.inviteLink || ""}
                  className="font-mono text-xs bg-muted/50 border-border select-all"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <Button
                  type="button"
                  variant={copied ? "default" : "outline"}
                  className={copied ? "bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shrink-0" : "gap-1.5 shrink-0"}
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Link</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => {
                setResendInfo(null);
                router.refresh();
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
