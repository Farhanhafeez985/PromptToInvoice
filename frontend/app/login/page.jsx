"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";
import AuthShell from "@/components/AuthShell";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const redirectTo = searchParams.get("from") || "/app/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(form);
    setSubmitting(false);
    if (result.ok) {
      router.replace(redirectTo);
    } else {
      setError(result.error || "Login failed");
    }
  };

  return (
    <AuthShell mode="login">
      <div className={loginStyles.formContainer}>
        <h1 className={loginStyles.title}>Welcome back</h1>
        <p className={loginStyles.subtitle}>
          Sign in to continue creating and managing your invoices.
        </p>

        {error && (
          <div className={loginStyles.error} role="alert" aria-live="polite">
            {error}
          </div>
        )}

        <form className={loginStyles.form} onSubmit={onSubmit}>
          <div className={loginStyles.formGroup}>
            <label className={loginStyles.label} htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              autoFocus
              required
              className={loginStyles.input}
              value={form.email}
              onChange={onChange}
            />
          </div>

          <div className={loginStyles.formGroup}>
            <label className={loginStyles.label} htmlFor="password">
              Password
            </label>
            <div className={loginStyles.passwordContainer}>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                className={loginStyles.passwordInput}
                value={form.password}
                onChange={onChange}
              />
              <button
                type="button"
                className={loginStyles.passwordToggle}
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={loginStyles.submitButton}
            disabled={submitting}
          >
            {submitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className={loginStyles.signupContainer}>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className={loginStyles.signupLink}>
            Sign up
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export default function Login() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
