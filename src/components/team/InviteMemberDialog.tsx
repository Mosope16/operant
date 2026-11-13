"use client";

import { useState, useTransition } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRole } from "@prisma/client";
import { inviteMemberAction } from "@/app/actions/team";
import { useRouter } from "next/navigation";
import { Check, Copy, CheckCircle2, Mail, Loader2, AlertCircle, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function InviteMemberDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("TECHNICIAN");
  const [isPending, startTransition] = useTransition();
  const [createdInvite, setCreatedInvite] = useState<{
    email: string;
    role: string;
    inviteLink: string;
    emailSent: boolean;
    emailError?: string | null;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setCreatedInvite(null);
      setError(null);
      setEmail("");
      setRole("TECHNICIAN");
      router.refresh();
    }
  };

  const handleInvite = async () => {
    if (!email) return;
    setError(null);

    startTransition(async () => {
      try {
        const res = await inviteMemberAction(email, role);
        if (res && res.inviteLink) {
          setCreatedInvite({
            email,
            role,
            inviteLink: res.inviteLink,
            emailSent: !!res.emailSent,
            emailError: res.emailError,
          });
        } else {
          handleOpenChange(false);
        }
      } catch (err: any) {
        setError(err.message || "Failed to send invitation.");
      }
    });
  };

  const handleCopy = async () => {
    if (!createdInvite?.inviteLink) return;
    try {
      await navigator.clipboard.writeText(createdInvite.inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={
        <Button className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20">
          <UserPlus className="h-3.5 w-3.5" />
          Invite Member
        </Button>
      }>
        <UserPlus className="h-3.5 w-3.5" />
        Invite Member
      </DialogTrigger>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[480px] max-h-[90dvh] overflow-y-auto bg-popover/95 border border-emerald-500/20 backdrop-blur-xl text-foreground shadow-2xl p-4 sm:p-6">
        {createdInvite ? (
          <div className="space-y-5 py-2">
            <DialogHeader>
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                <DialogTitle className="text-xl font-bold tracking-tight">Invitation Created</DialogTitle>
              </div>
            </DialogHeader>

            <div className="rounded-xl border border-white/[0.08] bg-card/60 backdrop-blur-md p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{createdInvite.email}</span>
                <Badge variant="outline" className="rounded-full bg-emerald-500/10 text-emerald-400 border-emerald-500/25 text-xs font-mono">
                  {createdInvite.role}
                </Badge>
              </div>

              {createdInvite.emailSent ? (
                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>Invitation email delivered successfully.</span>
                </div>
              ) : createdInvite.emailError ? (
                <div className="flex items-start gap-2 text-xs text-amber-400 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Email notice: </span>
                    <span>{createdInvite.emailError}</span>
                    <div className="mt-1 text-[11px] opacity-90">You can copy and send the invite link manually below.</div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-muted-foreground">
                  Share the link below with your invitee.
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="inviteLink" className="text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-wider">
                Direct Invite Link (Expires in 7 days)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="inviteLink"
                  readOnly
                  value={createdInvite.inviteLink}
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

            <DialogFooter className="pt-2 flex sm:justify-between items-center gap-2 border-t border-white/[0.06]">
              <Button
                type="button"
                variant="ghost"
                className="h-9 text-xs text-muted-foreground hover:text-foreground hover:bg-white/[0.06]"
                onClick={() => {
                  setCreatedInvite(null);
                  setEmail("");
                  setRole("TECHNICIAN");
                }}
              >
                + Invite Another
              </Button>
              <Button
                type="button"
                className="h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/20"
                onClick={() => handleOpenChange(false)}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Invite Team Member</DialogTitle>
            </DialogHeader>

            {error && (
              <div className="flex items-center gap-2 p-3 text-xs sm:text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid gap-4 py-2">
              <div className="grid gap-2">
                <Label htmlFor="email" className="text-xs font-medium text-foreground/90">Email address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="colleague@example.com"
                  value={email}
                  disabled={isPending}
                  className="h-9 text-xs sm:text-sm bg-card/40 border-white/[0.08] backdrop-blur-sm focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500/50"
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && email) {
                      e.preventDefault();
                      handleInvite();
                    }
                  }}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="role" className="text-xs font-medium text-foreground/90">Role Template</Label>
                <Select value={role} onValueChange={(val) => setRole(val as UserRole)} disabled={isPending}>
                  <SelectTrigger id="role" className="h-9 text-xs bg-card/40 border-white/[0.08] backdrop-blur-sm focus:ring-emerald-500/40">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover/95 border-emerald-500/20 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="ADMIN" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Admin — Full workspace management</SelectItem>
                    <SelectItem value="MANAGER" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Manager — Assets, maintenance & technicians</SelectItem>
                    <SelectItem value="TECHNICIAN" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Technician — Handles assigned work orders</SelectItem>
                    <SelectItem value="REQUESTER" className="text-xs focus:bg-emerald-500/10 focus:text-emerald-400">Requester — Reports equipment faults</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-2 border-t border-white/[0.06] flex flex-col-reverse sm:flex-row gap-2">
              <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending} className="w-full sm:w-auto h-9 text-xs border-white/[0.08] bg-card/60 text-foreground/80 hover:bg-white/[0.08]">
                Cancel
              </Button>
              <Button 
                onClick={handleInvite} 
                disabled={isPending || !email}
                className="w-full sm:w-auto h-9 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white gap-1.5 shadow-md shadow-emerald-950/40 border border-emerald-400/20"
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}