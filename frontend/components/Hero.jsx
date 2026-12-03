"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { heroStyles } from "@/assets/dummyStyles";
import { SignedIn, SignedOut, useAuth } from "@/context/AuthContext";

const Hero = () => {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const handleSignedInPrimary = () => {
    router.push("/app/create-invoice");
  };

  const handleSignedOutPrimary = () => {
    router.push("/signup");
  };

  const handleDemoAction = () => {
    router.push(isSignedIn ? "/app/create-invoice" : "/signup");
  };

  return (
    <section className={heroStyles.section}>
      <div className={heroStyles.container}>
        <div className={heroStyles.grid}>
          {/* LEFT SIDE */}
          <div className={heroStyles.content}>
            <div className={heroStyles.contentInner}>
              <div className={heroStyles.badge}>
                <div className={heroStyles.badgeDot} />
                <span className={heroStyles.badgeText}>
                  Built for freelancers, studios &amp; small teams
                </span>
              </div>

              <h1 className={heroStyles.heading}>
                <span className={heroStyles.headingLine1}>Turn plain notes</span>
                <br />
                <span className={heroStyles.headingLine2}>into client-ready</span>
                <br />
                <span className={heroStyles.headingLine3}>invoices.</span>
              </h1>

              <p className={heroStyles.description}>
                Paste an email, project brief, or receipt.{" "}
                <span className={heroStyles.descriptionHighlight}>
                  PromptToInvoice
                </span>{" "}
                pulls out the line items, applies your tax defaults, and formats
                a clean PDF invoice in seconds.
              </p>

              {/* CTA */}
              <div className={heroStyles.ctaContainer}>
                <SignedIn>
                  <button
                    type="button"
                    onClick={handleSignedInPrimary}
                    className={heroStyles.primaryButton}
                  >
                    <span>Create invoice</span>
                    <svg
                      className={heroStyles.primaryButtonIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14m-7-7l7 7-7 7" />
                    </svg>
                  </button>
                </SignedIn>

                <SignedOut>
                  <button
                    type="button"
                    onClick={handleSignedOutPrimary}
                    className={heroStyles.primaryButton}
                  >
                    <span>Start free</span>
                    <svg
                      className={heroStyles.primaryButtonIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M5 12h14m-7-7l7 7-7 7" />
                    </svg>
                  </button>
                </SignedOut>

                <a href="#features" className={heroStyles.secondaryButton}>
                  <span>See how it works</span>
                  <svg
                    className={heroStyles.secondaryButtonIcon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </a>
              </div>

              {/* Highlights */}
              <div className={heroStyles.featuresGrid}>
                {[
                  {
                    label: "AI extraction",
                    desc: "Reads text, PDFs & receipts",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                    ),
                  },
                  {
                    label: "Instant math",
                    desc: "Accurate subtotals & tax",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="4" y="2" width="16" height="20" rx="2" />
                        <line x1="8" y1="6" x2="16" y2="6" />
                        <line x1="8" y1="11" x2="10" y2="11" />
                        <line x1="14" y1="11" x2="16" y2="11" />
                        <line x1="8" y1="15" x2="10" y2="15" />
                        <line x1="14" y1="15" x2="16" y2="15" />
                      </svg>
                    ),
                  },
                  {
                    label: "Print & PDF ready",
                    desc: "Logo, stamp & signature",
                    icon: (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <polyline points="6 9 6 2 18 2 18 9" />
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                        <rect x="6" y="14" width="12" height="8" />
                      </svg>
                    ),
                  },
                ].map((feature) => (
                  <div key={feature.label} className={heroStyles.featureItem}>
                    <div className={heroStyles.featureIcon}>{feature.icon}</div>
                    <div className={heroStyles.featureText}>
                      <div className={heroStyles.featureLabel}>
                        {feature.label}
                      </div>
                      <div className={heroStyles.featureDesc}>
                        {feature.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Clean Sample Invoice Preview */}
          <div className={heroStyles.demoColumn}>
            <div className={heroStyles.demoContainer}>
              <div className={heroStyles.demoCard}>
                <div className={heroStyles.cardHeader}>
                  <div className={heroStyles.cardLogoContainer}>
                    <div className={heroStyles.cardLogo}>AC</div>
                    <div>
                      <div className={heroStyles.cardClientName}>
                        Acme Corporation LLC
                      </div>
                      <div className={heroStyles.cardClientGst}>
                        EIN: 12-3456789
                      </div>
                    </div>
                  </div>

                  <div className={heroStyles.cardInvoiceInfo}>
                    <div className={heroStyles.cardInvoiceLabel}>Invoice</div>
                    <div className={heroStyles.cardInvoiceNumber}>
                      #INV-1024
                    </div>
                    <div className={heroStyles.cardStatus}>Paid</div>
                  </div>
                </div>

                <div className={heroStyles.itemsContainer}>
                  {[
                    {
                      description: "Website Design & Development",
                      amount: "$2,500",
                    },
                    { description: "Strategy Call (2 hours)", amount: "$300" },
                    { description: "Hosting & Launch Setup", amount: "$200" },
                  ].map((item) => (
                    <div key={item.description} className={heroStyles.itemRow}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={heroStyles.itemDot} />
                        <span className={heroStyles.itemDescription}>
                          {item.description}
                        </span>
                      </div>
                      <span className={heroStyles.itemAmount}>
                        {item.amount}
                      </span>
                    </div>
                  ))}
                </div>

                <div className={heroStyles.calculationContainer}>
                  <div className={heroStyles.calculationRow}>
                    <span className={heroStyles.calculationLabel}>
                      Subtotal
                    </span>
                    <span className={heroStyles.calculationValue}>$3,000.00</span>
                  </div>
                  <div className={heroStyles.calculationRow}>
                    <span className={heroStyles.calculationLabel}>
                      Tax (0%)
                    </span>
                    <span className={heroStyles.calculationValue}>$0.00</span>
                  </div>
                  <div className={heroStyles.totalRow}>
                    <span className={heroStyles.totalLabel}>Total Due</span>
                    <span className={heroStyles.totalValue}>$3,000.00</span>
                  </div>
                </div>

                <div className={heroStyles.actionButtons}>
                  <button
                    type="button"
                    onClick={handleDemoAction}
                    className={heroStyles.previewButton}
                  >
                    Preview PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleDemoAction}
                    className={heroStyles.sendButton}
                  >
                    Try with your text
                  </button>
                </div>

                <div className={heroStyles.aiIndicator}>
                  <div className={heroStyles.aiIndicatorDot} />
                  <div className={heroStyles.aiIndicatorContent}>
                    <span>Parsed from note:</span>
                    <span className={heroStyles.aiIndicatorText}>
                      &ldquo;Web design $2,500, 2h call $300, hosting $200&rdquo;
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
