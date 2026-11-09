"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { acceptInvitationAction } from "@/app/actions/team";
import { signUp, signIn } from "@/lib/auth/auth-client";

interface AcceptInviteClientProps {
  token: string;
  email: string;
  role: string;
  tenantName: string;
  isAlreadySignedIn?: boolean;
  sessionName?: string;
}

export function AcceptInviteClient({
  token,
  email,
  role,
  tenantName,
  isAlreadySignedIn = false,
  sessionName = "",
}: AcceptInviteClientProps) {
  const [firstName, setFirstName] = useState(sessionName.split(" ")[0] || "");
  const [lastName, setLastName] = useState(sessionName.split(" ").slice(1).join(" ") || "");
  const [password, setPassword] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleJoinAlreadySignedIn = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const nameParts = (sessionName || "").split(" ");
        const fName = firstName || nameParts[0] || "User";
        const lName = lastName || nameParts.slice(1).join(" ") || "";
        await acceptInvitationAction(token, fName, lName);
        window.location.href = "/dashboard";
      } catch (err: any) {
        setError(err.message || "Failed to accept invitation.");
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !password) {
      setError("Please fill out all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    startTransition(async () => {
      try {
        // Step 1: Create or authenticate account in Neon Auth
        const signUpRes = await signUp.email({
          email,
          password,
          name: `${firstName} ${lastName}`.trim(),
          callbackURL: "/dashboard",
        });

        if (signUpRes?.error) {
          // If the account already exists in Neon Auth, attempt sign-in with provided password
          const signInRes = await signIn.email({
            email,
            password,
            callbackURL: "/dashboard",
          });
          if (signInRes?.error) {
            setError(
              signUpRes.error.message ||
                signInRes.error.message ||
                "Failed to authenticate with Neon Auth. Please check your credentials."
            );
            return;
          }
        }

        // Step 2: Accept invitation and provision workspace membership
        await acceptInvitationAction(token, firstName, lastName, password);
        window.location.href = "/dashboard";
      } catch (err: any) {
        setError(err.message || "Failed to accept invitation.");
      }
    });
  };

  return (
    <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
      <div className="flex flex-col space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Accept Invitation</h1>
        <p className="text-sm text-muted-foreground">
          You have been invited to join <strong>{tenantName}</strong> as a <strong>{role}</strong>.
        </p>
      </div>

      {error && (
        <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
          {error}
        </div>
      )}

      {isAlreadySignedIn ? (
        <form onSubmit={handleJoinAlreadySignedIn} className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm space-y-1">
            <p className="text-muted-foreground">You are signed in as:</p>
            <p className="font-semibold text-foreground">{email}</p>
          </div>
          <Button
            disabled={isPending}
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700"
          >
            {isPending ? "Joining workspace..." : "Accept & Join Workspace"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} disabled />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name">First name</Label>
                <Input
                  id="first-name"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name">Last name</Label>
                <Input
                  id="last-name"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Create a password</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <Button
              disabled={isPending}
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
            >
              {isPending ? "Creating account..." : "Join Workspace"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
