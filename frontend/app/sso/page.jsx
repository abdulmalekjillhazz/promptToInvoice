"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { API_BASE } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { setNavState } from "@/lib/navState";
import { setIntegrationSession } from "@/lib/integrationSession";
import { loginStyles } from "@/assets/dummyStyles";

function SsoExchangeHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useAuth();
  const startedRef = useRef(false);
  const code = (searchParams.get("code") || "").trim();
  const validationError = !code
    ? "Missing integration handoff code."
    : !API_BASE
      ? "Backend API URL is not configured (set NEXT_PUBLIC_API_BASE_URL)."
      : "";
  const [asyncError, setAsyncError] = useState("");
  const error = validationError || asyncError;

  useEffect(() => {
    if (validationError || startedRef.current) return;
    startedRef.current = true;
    router.prefetch("/app/create-invoice");

    async function exchange() {
      try {
        const res = await fetch(`${API_BASE}/api/integrations/exchange`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success || !data.token) {
          setAsyncError(data.message || "Could not verify handoff link.");
          return;
        }

        setSession(data.token, data.user);
        if (data.returnUrl) {
          setIntegrationSession({
            handoffId: data.handoffId,
            returnUrl: data.returnUrl,
            externalRef: data.externalRef,
            source: data.source,
            hasWebhook: data.hasWebhook,
          });
        }

        if (data.draft && typeof data.draft === "object") {
          setNavState("new", data.draft);
        }

        router.replace("/app/create-invoice");
      } catch {
        setAsyncError("Network error while connecting your session.");
      }
    }

    exchange();
  }, [code, router, setSession, validationError]);

  return (
    <div className={loginStyles.root}>
      <div className={loginStyles.container}>
        <div className={loginStyles.formContainer}>
          <h1 className={loginStyles.title}>
            {error ? "Session Handoff Failed" : "Connecting Workspace"}
          </h1>
          <p className={loginStyles.subtitle}>
            {error
              ? "Please return to your source app and try again."
              : "Signing you in and loading your invoice draft..."}
          </p>
          {error && (
            <>
              <div className={loginStyles.error} role="alert">
                {error}
              </div>
              <Link href="/login" className={loginStyles.submitButton}>
                Go to Sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SsoPage() {
  return (
    <Suspense fallback={null}>
      <SsoExchangeHandler />
    </Suspense>
  );
}
