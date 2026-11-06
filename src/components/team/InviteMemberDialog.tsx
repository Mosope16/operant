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
import { Check, Copy, CheckCircle2, Mail, Loader2, AlertCircle } from "lucide-react";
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
      <DialogTrigger render={<Button className="bg-emerald-600 text-white hover:bg-emerald-700" />}>
        + Invite member
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        {createdInvite ? (
          <div className="space-y-5 py-2">
            <DialogHeader>
              <div className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 className="h-6 w-6" />
                <DialogTitle className="text-xl">Invitation Created</DialogTitle>
              </div>
            </DialogHeader>

            <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{createdInvite.email}</span>
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs">
                  {createdInvite.role}
                </Badge>
              </div>

              {createdInvite.emailSent ? (
                <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>Invitation email delivered successfully.</span>
                </div>
              ) : createdInvite.emailError ? (
                <div className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 p-2.5 rounded-md border border-amber-500/20">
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
              <Label htmlFor="inviteLink" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Direct Invite Link (Expires in 7 days)
              </Label>
              <div className="flex gap-2">
                <Input
                  id="inviteLink"
                  readOnly
                  value={createdInvite.inviteLink}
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

            <DialogFooter className="pt-2 flex sm:justify-between items-center gap-2">
              <Button
                type="button"
                variant="ghost"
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
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => handleOpenChange(false)}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle>Invite a new member</DialogTitle>
            </DialogHeader>

            {error && (
              <div className="flex items-center gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid gap-4 py-2">
              <div className="grid gap-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="colleague@example.com"
                  value={email}
                  disabled={isPending}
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
                <Label htmlFor="role">Role</Label>
                <Select value={role} onValueChange={(val) => setRole(val as UserRole)} disabled={isPending}>
                  <SelectTrigger id="role">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin — Full workspace management</SelectItem>
                    <SelectItem value="MANAGER">Manager — Assets, maintenance & workers</SelectItem>
                    <SelectItem value="TECHNICIAN">Technician — Handles assigned work orders</SelectItem>
                    <SelectItem value="REQUESTER">Requester — Reports equipment faults</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button 
                onClick={handleInvite} 
                disabled={isPending || !email}
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {isPending ? "Sending..." : "Send invitation"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
