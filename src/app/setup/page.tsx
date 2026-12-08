"use client";

import { useState } from "react";
import Link from "next/link";
import { auth as clientAuth } from "@/lib/firebase";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, Loader2, ArrowLeft } from "lucide-react";

export default function SetupPage() {
  const { user, isAdmin } = useAuth();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSetup = async () => {
    if (!user) return;
    setStatus("loading");
    setMessage("");

    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/setup-admin", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage(data.message);
      } else {
        setStatus("error");
        setMessage(data.error);
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center max-w-md">
          <ShieldAlert className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Authentication Required</h1>
          <p className="text-muted-foreground mb-6">You need to sign in before setting up admin access.</p>
          <Button asChild>
            <Link href="/account/login">Sign In</Link>
          </Button>
          <div className="mt-4">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="text-center max-w-md">
          <ShieldCheck className="h-16 w-16 text-accent mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">You&apos;re Already an Admin</h1>
          <p className="text-muted-foreground mb-6">You have admin access. Go to the admin panel to manage the store.</p>
          <Button asChild>
            <Link href="/secure-admin-panel">Go to Admin Panel</Link>
          </Button>
          <div className="mt-4">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-premium text-center">
          <ShieldAlert className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Admin Setup</h1>
          <p className="text-muted-foreground mb-2">
            This will make <strong>{user.email}</strong> an admin.
          </p>
          <p className="text-xs text-muted-foreground mb-6">
            This only works if no admin exists yet. After promotion, sign out and sign back in.
          </p>

          {status === "success" && (
            <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-sm text-green-500 font-medium mb-4">
              {message}
            </div>
          )}

          {status === "error" && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-500 font-medium mb-4">
              {message}
            </div>
          )}

          {status !== "success" ? (
            <Button onClick={handleSetup} className="w-full h-12 rounded-xl font-semibold" disabled={status === "loading"}>
              {status === "loading" ? (
                <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Setting up...</>
              ) : (
                "Become Admin"
              )}
            </Button>
          ) : (
            <Button asChild className="w-full">
              <Link href="/account/login">Go to Sign In</Link>
            </Button>
          )}

          <div className="mt-4">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
