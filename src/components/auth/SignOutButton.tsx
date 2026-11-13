"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth/auth-client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { LogOut, Loader2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface SignOutButtonProps {
  variant?: "header" | "icon" | "full" | "button";
  className?: string;
  showConfirm?: boolean;
  title?: string;
}

export function SignOutButton({
  variant = "button",
  className,
  showConfirm = true,
  title = "Sign Out / Clock Out",
}: SignOutButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const performSignOut = async () => {
    try {
      setLoading(true);
      await signOut();
    } catch (err) {
      console.error("[SignOut Error]", err);
    } finally {
      router.replace("/signin");
      router.refresh();
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (showConfirm) {
      setOpen(true);
    } else {
      performSignOut();
    }
  };

  return (
    <>
      {variant === "icon" && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={handleClick}
          title={title}
          aria-label={title}
          disabled={loading}
          className={cn(
            "text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0",
            className
          )}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
        </Button>
      )}

      {variant === "header" && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleClick}
          title={title}
          disabled={loading}
          className={cn(
            "h-8 px-2.5 text-xs font-medium gap-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors",
            className
          )}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">Clock Out</span>
        </Button>
      )}

      {variant === "full" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClick}
          disabled={loading}
          className={cn(
            "w-full justify-center text-xs font-medium gap-2 text-destructive border-destructive/25 bg-destructive/5 hover:bg-destructive/15 transition-colors",
            className
          )}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span>Clock Out & Sign Out</span>
        </Button>
      )}

      {variant === "button" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClick}
          disabled={loading}
          className={cn(
            "text-xs gap-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive/10",
            className
          )}
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogOut className="w-3.5 h-3.5" />
          )}
          <span>Clock Out</span>
        </Button>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-sm max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base font-semibold">
              <div className="w-8 h-8 rounded-full bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              Clock Out & Sign Out
            </DialogTitle>
            <DialogDescription className="text-xs pt-1">
              Are you sure you want to clock out? Your active session on this device will be closed.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={loading}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={performSignOut}
              disabled={loading}
              className="text-xs gap-1.5 min-w-[120px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Signing out...</span>
                </>
              ) : (
                <>
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Clock Out</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
