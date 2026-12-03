"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { heroStyles } from "@/assets/dummyStyles";
import { SignedIn, SignedOut, useAuth } from "@/context/AuthContext";

const Hero = () => {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const handlePrimaryAction = () => {
    router.push(isSignedIn ? "/app/create-invoice" : "/signup");
  };

  return (
    <section className={heroStyles.section}>
      <div className={heroStyles.container}>
        <div className={heroStyles.grid}>
          {/* Left column */}
          <div className={heroStyles.content}>
            <div className={heroStyles.contentInner}>
              <h1 className={heroStyles.heading}>
                <span className={heroStyles.headingLine1}>Turn project notes </span>
                <span className={heroStyles.headingLine2}>into client-ready </span>
                <span className={heroStyles.headingLine3}>invoices.</span>
              </h1>

              <p className={heroStyles.description}>
                Paste an email, receipt, or project summary, or fill in your
                own line items.{" "}
                <span className={heroStyles.descriptionHighlight}>
                  PromptToInvoice
                </span>{" "}
                calculates totals and tax, applies your business branding, and
                exports an A4 PDF.
              </p>

              <div className={heroStyles.ctaContainer}>
                <SignedIn>
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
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
                    onClick={handlePrimaryAction}
                    className={heroStyles.primaryButton}
                  >
                    <span>Get started</span>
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
                  <span>How it works</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: clean sample invoice preview */}
          <div className={heroStyles.demoColumn}>
            <div className={heroStyles.demoContainer}>
              <div className={heroStyles.demoCard}>
                <div className={heroStyles.cardHeader}>
                  <div className={heroStyles.cardLogoContainer}>
                    <div className={heroStyles.cardLogo}>NS</div>
                    <div>
                      <div className={heroStyles.cardClientName}>
                        Northstar Studio LLC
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
