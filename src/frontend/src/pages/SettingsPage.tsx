import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKarma, formatRelativeTime } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarDays,
  Settings,
  Shield,
  TrendingUp,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Result } from "../backend.d";
import { useAuth } from "../context/AuthContext";
import { useMyProfile, useSetUsername } from "../hooks/useBackend";

export default function SettingsPage() {
  const { isLoggedIn, login } = useAuth();
  const { data: profile, isLoading } = useMyProfile();
  const setUsername = useSetUsername();
  const [usernameInput, setUsernameInput] = useState("");
  const [touched, setTouched] = useState(false);

  // Pre-fill with current username when profile loads
  useEffect(() => {
    if (profile?.username && !touched) {
      setUsernameInput(profile.username);
    }
  }, [profile?.username, touched]);

  if (!isLoggedIn) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center space-y-4"
        data-ocid="settings-login-gate"
      >
        <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
          <Settings className="w-6 h-6 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Account Settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Log in to manage your account.
          </p>
        </div>
        <Button onClick={login}>Log In with Internet Identity</Button>
      </div>
    );
  }

  const handleSetUsername = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = usernameInput.trim();
    if (!trimmed) return;
    if (trimmed === profile?.username) {
      toast.info("That's already your username.");
      return;
    }
    setUsername.mutate(trimmed, {
      onSuccess: (rawResult) => {
        const result = rawResult as Result;
        if (result.__kind__ === "ok") {
          toast.success("Username updated!");
          setTouched(false);
        } else {
          toast.error(result.err);
        }
      },
      onError: () => toast.error("Something went wrong. Try again."),
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 w-full rounded" />
        <Skeleton className="h-28 w-full rounded" />
      </div>
    );
  }

  const totalKarma = profile
    ? Number(profile.postKarma) + Number(profile.commentKarma)
    : 0;

  const avatarLetter = (profile?.username || "?").slice(0, 1).toUpperCase();

  return (
    <div className="max-w-xl space-y-5" data-ocid="settings-page">
      {/* Page header */}
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Account Settings</h1>
      </div>

      {/* Profile overview */}
      <div className="bg-card border border-border rounded overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <User className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">
            Your Profile
          </h2>
          {profile?.username && (
            <Link
              to="/u/$username"
              params={{ username: profile.username }}
              className="ml-auto text-xs text-primary hover:underline"
              data-ocid="view-profile-link"
            >
              View profile →
            </Link>
          )}
        </div>

        <div className="p-4 space-y-4">
          {/* Avatar + info */}
          {profile && (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xl flex-shrink-0">
                {avatarLetter}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">
                  {profile.username ? (
                    <>u/{profile.username}</>
                  ) : (
                    <span className="text-muted-foreground italic">
                      No username set
                    </span>
                  )}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="karma-badge">
                    <TrendingUp className="w-3 h-3" />
                    {formatKarma(BigInt(totalKarma))} karma
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                  <CalendarDays className="w-3 h-3" />
                  <span>Joined {formatRelativeTime(profile.joinedAt)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Karma breakdown */}
          {profile && (
            <div className="flex gap-4 py-3 border-t border-border">
              <div className="text-center flex-1">
                <p className="text-base font-bold text-primary">
                  {formatKarma(profile.postKarma)}
                </p>
                <p className="text-xs text-muted-foreground">Post karma</p>
              </div>
              <div className="w-px bg-border" />
              <div className="text-center flex-1">
                <p className="text-base font-bold text-primary">
                  {formatKarma(profile.commentKarma)}
                </p>
                <p className="text-xs text-muted-foreground">Comment karma</p>
              </div>
            </div>
          )}

          <Separator />

          {/* Username form */}
          <form onSubmit={handleSetUsername} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-sm font-medium">
                {profile?.username ? "Change username" : "Set username"}
              </Label>
              <Input
                id="username"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  setTouched(true);
                }}
                placeholder="Choose a username"
                className="bg-muted/30 border-border"
                maxLength={30}
                data-ocid="username-input"
              />
              <p className="text-xs text-muted-foreground">
                {usernameInput.length}/30 characters
              </p>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-2 p-2.5 rounded bg-muted/20 border border-border">
              <AlertTriangle className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground">
                Your username is public and visible to all users on Vintage
                Garden. Choose carefully — changes are reflected immediately.
              </p>
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={
                !usernameInput.trim() ||
                setUsername.isPending ||
                usernameInput.trim() === profile?.username
              }
              data-ocid="set-username-btn"
            >
              {setUsername.isPending ? "Saving…" : "Save Username"}
            </Button>
          </form>
        </div>
      </div>

      {/* Account info */}
      <div className="bg-card border border-border rounded overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">Account</h2>
        </div>
        <div className="p-4 space-y-2">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your account is secured through Internet Identity — a
            privacy-preserving authentication system on the Internet Computer.
            No password or email required.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link to="/">
              <Button size="sm" variant="outline" className="text-xs">
                Home Feed
              </Button>
            </Link>
            <Link to="/submit">
              <Button size="sm" variant="outline" className="text-xs">
                New Post
              </Button>
            </Link>
            <Link to="/communities" search={{ q: undefined }}>
              <Button size="sm" variant="outline" className="text-xs">
                Browse Communities
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
