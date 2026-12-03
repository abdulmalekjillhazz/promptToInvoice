"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { navbarStyles } from "@/assets/dummyStyles";
import { SignedOut, useAuth } from "@/context/AuthContext";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      const pathname = window.location.pathname || "/";
      if (
        pathname === "/login" ||
        pathname === "/signup" ||
        pathname.startsWith("/auth") ||
        pathname === "/"
      ) {
        router.replace("/app/dashboard");
      }
    }
  }, [isSignedIn, router]);

  function openSignUp() {
    setOpen(false);
    router.push("/signup");
  }

  return (
    <header className={navbarStyles.header}>
      <div className={navbarStyles.container}>
        <nav className={navbarStyles.nav}>
          <div className={navbarStyles.logoSection}>
            <Link href="/" className={navbarStyles.logoLink}>
              <img
                src="/logo.png"
                alt="PromptToInvoice logo"
                className={navbarStyles.logoImage}
              />
              <span className={navbarStyles.logoText}>PromptToInvoice</span>
            </Link>

            <div className={navbarStyles.desktopNav}>
              <a href="#features" className={navbarStyles.navLink}>
                Features
              </a>
              <a href="#pricing" className={navbarStyles.navLinkInactive}>
                Pricing
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={navbarStyles.authSection}>
              <SignedOut>
                <Link href="/login" className={navbarStyles.signInButton}>
                  Sign in
                </Link>
                <button
                  onClick={openSignUp}
                  className={navbarStyles.signUpButton}
                  type="button"
                >
                  <span className={navbarStyles.signUpText}>Get started</span>
                  <svg
                    className={navbarStyles.signUpIcon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14m-7-7l7 7-7 7" />
                  </svg>
                </button>
              </SignedOut>
              {isSignedIn && (
                <Link
                  href="/app/dashboard"
                  className={navbarStyles.signUpButton}
                >
                  Dashboard
                </Link>
              )}
            </div>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className={navbarStyles.mobileMenuButton}
            >
              <div className={navbarStyles.mobileMenuIcon}>
                <span
                  className={`${navbarStyles.mobileMenuLine1} ${
                    open
                      ? navbarStyles.mobileMenuLine1Open
                      : navbarStyles.mobileMenuLine1Closed
                  }`}
                />
                <span
                  className={`${navbarStyles.mobileMenuLine2} ${
                    open
                      ? navbarStyles.mobileMenuLine2Open
                      : navbarStyles.mobileMenuLine2Closed
                  }`}
                />
                <span
                  className={`${navbarStyles.mobileMenuLine3} ${
                    open
                      ? navbarStyles.mobileMenuLine3Open
                      : navbarStyles.mobileMenuLine3Closed
                  }`}
                />
              </div>
            </button>
          </div>
        </nav>
      </div>

      <div className={`${open ? "block" : "hidden"} ${navbarStyles.mobileMenu}`}>
        <div className={navbarStyles.mobileMenuContainer}>
          <a
            href="#features"
            onClick={() => setOpen(false)}
            className={navbarStyles.mobileNavLink}
          >
            Features
          </a>
          <a
            href="#pricing"
            onClick={() => setOpen(false)}
            className={navbarStyles.mobileNavLink}
          >
            Pricing
          </a>

          <div className={navbarStyles.mobileAuthSection}>
            <SignedOut>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={navbarStyles.mobileSignIn}
              >
                Sign in
              </Link>
              <button
                type="button"
                onClick={openSignUp}
                className={navbarStyles.mobileSignUp}
              >
                Get started
              </button>
            </SignedOut>
            {isSignedIn && (
              <Link
                href="/app/dashboard"
                onClick={() => setOpen(false)}
                className={navbarStyles.mobileSignUp}
              >
                Dashboard
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
