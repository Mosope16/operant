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
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleResend} 
          disabled={isPending} 
          className="h-8 text-xs gap-1.5 border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]"
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Resend / Link
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleRevoke} 
          disabled={isPending} 
          className="h-8 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
        >
          Revoke
        </Button>
      </div>

      <Dialog open={!!resendInfo} onOpenChange={(open) => !open && setResendInfo(null)}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[480px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              <DialogTitle className="text-xl font-bold tracking-tight">Invitation Refreshed</DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {resendInfo?.emailSent ? (
              <div className="text-xs text-emerald-400 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                A fresh invitation email was dispatched successfully.
              </div>
            ) : resendInfo?.emailError ? (
              <div className="flex items-start gap-2 text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Email notice: </span>
                  <span>{resendInfo.emailError}</span>
                  <div className="mt-1 text-[11px] opacity-90">Copy and share the invitation link manually below.</div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                Copy and share the refreshed link below with your invitee.
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="resendLink" className="text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                Direct Invite Link (Expires in 7 days)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="resendLink"
                  readOnly
                  value={resendInfo?.inviteLink || ""}
                  className="h-9 font-mono text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm select-all"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <Button
                  type="button"
                  variant={copied ? "default" : "outline"}
                  className={copied ? "h-9 text-xs bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shrink-0" : "h-9 text-xs gap-1.5 shrink-0 border-white/[0.08] bg-card/60"}
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-white/[0.06] pt-3">
            <Button
              type="button"
              className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20"
              onClick={() => setResendInfo(null)}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}