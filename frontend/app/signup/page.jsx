"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";

export default function Signup() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);
    if (result.ok) {
      router.replace("/app/dashboard");
    } else {
      setError(result.error || "Sign up failed.");
    }
  };

  return (
    <div className={loginStyles.root}>
      <div className={loginStyles.container}>
        <div className={loginStyles.formContainer}>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 mb-6 group"
          >
            <img src="/logo.png" alt="PromptToInvoice" className="h-8 w-8 object-contain" />
            <span className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition">
              PromptToInvoice
            </span>
          </Link>

          <h1 className={loginStyles.title}>Create your account</h1>
          <p className={loginStyles.subtitle}>
            Start turning notes and receipts into clean invoices.
          </p>

          {error && (
            <div className={loginStyles.error} role="alert">
              {error}
            </div>
          )}

          <form className={loginStyles.form} onSubmit={onSubmit}>
            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                required
                className={loginStyles.input}
                value={form.name}
                onChange={onChange}
              />
            </div>

            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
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
                  autoComplete="new-password"
                  placeholder="Create a password"
                  required
                  className={loginStyles.passwordInput}
                  value={form.password}
                  onChange={onChange}
                />
                <button
                  type="button"
                  className={loginStyles.passwordToggle}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="confirmPassword">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                required
                className={loginStyles.input}
                value={form.confirmPassword}
                onChange={onChange}
              />
            </div>

            <button
              type="submit"
              className={loginStyles.submitButton}
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className={loginStyles.signupContainer}>
            Already have an account?{" "}
            <Link href="/login" className={loginStyles.signupLink}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
