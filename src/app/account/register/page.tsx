"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useLocale } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState({ displayName: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signUp, signInWithGoogle } = useAuth();
  const router = useRouter();
  const { t } = useLocale();

  const redirectTarget = (isAdmin: boolean, fallback: string) => {
    if (isAdmin) return "/secure-admin-panel";
    return fallback;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError(t.account.password_min_length);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError(t.account.passwords_no_match);
      return;
    }

    setLoading(true);
    try {
      const { isAdmin } = await signUp(form.email, form.password, form.displayName, form.phone);
      router.replace(redirectTarget(isAdmin, "/account/profile"));
    } catch (err) {
      const code = (err as { code?: string })?.code;
      const msg =
        code === "auth/email-already-in-use"
          ? t.account.email_already_exists
          : code === "auth/weak-password"
          ? t.account.weak_password
          : code === "auth/invalid-email"
          ? t.account.invalid_email
          : t.account.failed_create_account;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const { isAdmin } = await signInWithGoogle();
      router.replace(redirectTarget(isAdmin, "/account/profile"));
    } catch (err) {
      const code = (err as { code?: string })?.code;
      const msg =
        code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request"
          ? t.account.sign_in_cancelled
          : code === "auth/account-exists-with-different-credential"
          ? t.account.account_exists
          : t.account.failed_create_account;
      setError(msg);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-premium">
          <div className="text-center mb-8">
            <Link href="/" className="inline-block">
              <span className="font-black text-3xl tracking-tighter">CREA<span className="text-accent">SHOP</span></span>
            </Link>
            <h1 className="text-2xl font-bold mt-4">{t.account.create_account}</h1>
            <p className="text-muted-foreground text-sm mt-1">{t.account.sign_up}</p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-12 rounded-xl font-semibold text-base flex items-center justify-center gap-3"
            onClick={handleGoogle}
            disabled={googleLoading || loading}
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            {googleLoading ? t.account.signing_in + "..." : t.account.continue_with_google}
          </Button>

          <div className="flex items-center gap-3 my-6">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">{t.account.or}</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-500 font-medium">{error}</div>
            )}

            <div className="space-y-2">
              <label htmlFor="displayName" className="text-sm font-medium">{t.account.display_name}</label>
              <Input id="displayName" name="displayName" type="text" placeholder="John Doe" required value={form.displayName} onChange={handleChange} autoComplete="name" />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">{t.account.email}</label>
              <Input id="email" name="email" type="email" placeholder="you@example.com" required value={form.email} onChange={handleChange} autoComplete="email" />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium">{t.account.phone}</label>
              <Input id="phone" name="phone" type="tel" placeholder="+1 (555) 000-0000" value={form.phone} onChange={handleChange} autoComplete="tel" />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">{t.account.password}</label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" required value={form.password} onChange={handleChange} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">{t.account.confirm_password}</label>
              <Input id="confirmPassword" name="confirmPassword" type={showPassword ? "text" : "password"} placeholder="••••••••" required value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" />
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl font-semibold text-base" disabled={loading || googleLoading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> {t.account.create_account + "..."}</> : t.account.create_account}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {t.account.already_have}{" "}
            <Link href="/account/login" className="text-accent font-semibold hover:underline">{t.account.login_link}</Link>
          </p>

          <div className="text-center mt-4">
            <Link href="/" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors">
              <ArrowLeft className="h-3 w-3" /> {t.nav.home}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
