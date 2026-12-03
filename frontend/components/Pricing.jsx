"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { pricingStyles, pricingCardStyles } from "@/assets/dummyStyles";
import { SignedIn, SignedOut, useAuth } from "@/context/AuthContext";

const PricingCard = ({
  title,
  price,
  period,
  description,
  features = [],
  isPopular = false,
  isAnnual = false,
  onCtaClick,
}) => (
  <div
    className={`${pricingCardStyles.card} ${
      isPopular ? pricingCardStyles.cardPopular : pricingCardStyles.cardRegular
    }`}
  >
    <div className={pricingCardStyles.content}>
      {isPopular && (
        <div className={pricingCardStyles.popularBadge}>
          <span className={pricingCardStyles.popularBadgeContent}>
            Recommended
          </span>
        </div>
      )}

      <div className={pricingCardStyles.header}>
        <h3
          className={`${pricingCardStyles.title} ${
            isPopular
              ? pricingCardStyles.titlePopular
              : pricingCardStyles.titleRegular
          }`}
        >
          {title}
        </h3>
        <p className={pricingCardStyles.description}>{description}</p>
      </div>

      <div className={pricingCardStyles.priceContainer}>
        <div className={pricingCardStyles.priceWrapper}>
          <span
            className={`${pricingCardStyles.price} ${
              isPopular
                ? pricingCardStyles.pricePopular
                : pricingCardStyles.priceRegular
            }`}
          >
            {price}
          </span>
          {period && (
            <span className={pricingCardStyles.period}>/{period}</span>
          )}
        </div>
        {isAnnual && (
          <div className={pricingCardStyles.annualBadge}>Billed annually</div>
        )}
      </div>

      <ul className={pricingCardStyles.featuresList}>
        {features.map((feature) => (
          <li key={feature} className={pricingCardStyles.featureItem}>
            <div
              className={`${pricingCardStyles.featureIcon} ${
                isPopular
                  ? pricingCardStyles.featureIconPopular
                  : pricingCardStyles.featureIconRegular
              }`}
            >
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <span className={pricingCardStyles.featureText}>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        <SignedIn>
          <button
            type="button"
            onClick={() =>
              onCtaClick && onCtaClick({ title, isPopular, isAnnual })
            }
            className={`${pricingCardStyles.ctaButton} ${
              isPopular
                ? pricingCardStyles.ctaButtonPopular
                : pricingCardStyles.ctaButtonRegular
            }`}
          >
            <span className={pricingCardStyles.ctaButtonText}>
              {isPopular ? "Open workspace" : "Choose plan"}
            </span>
          </button>
        </SignedIn>

        <SignedOut>
          <button
            type="button"
            onClick={() =>
              onCtaClick &&
              onCtaClick(
                { title, isPopular, isAnnual },
                { openSignInFallback: true }
              )
            }
            className={`${pricingCardStyles.ctaButton} ${
              isPopular
                ? pricingCardStyles.ctaButtonPopular
                : pricingCardStyles.ctaButtonRegular
            }`}
          >
            <span className={pricingCardStyles.ctaButtonText}>
              {title === "Starter" ? "Start free" : "Sign in"}
            </span>
          </button>
        </SignedOut>
      </div>
    </div>
  </div>
);

const Pricing = () => {
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const plans = {
    monthly: [
      {
        title: "Starter",
        price: "$0",
        period: "month",
        description: "Manual invoice drafting and business profile defaults.",
        features: [
          "Manual invoice creation and editing",
          "Saved business profile, logo, stamp, and signature",
          "Automatic tax and line-item totals",
          "USD and EUR currency support",
          "Print-ready A4 PDF export",
        ],
        isPopular: false,
      },
      {
        title: "Professional",
        price: "$29",
        period: "month",
        description: "Adds AI invoice extraction from notes, receipts, and PDFs.",
        features: [
          "Everything in Starter",
          "AI extraction from text notes, receipts, PDFs, and CSVs",
          "Invoice status and payment tracking",
          "Priority email support",
        ],
        isPopular: true,
      },
      {
        title: "Enterprise",
        price: "$99",
        period: "month",
        description: "Higher-volume billing and dedicated onboarding.",
        features: [
          "Everything in Professional",
          "High-volume AI document extraction",
          "Dedicated onboarding support",
        ],
        isPopular: false,
      },
    ],
    annual: [
      {
        title: "Starter",
        price: "$0",
        period: "month",
        description: "Manual invoice drafting and business profile defaults.",
        features: [
          "Manual invoice creation and editing",
          "Saved business profile, logo, stamp, and signature",
          "Automatic tax and line-item totals",
          "USD and EUR currency support",
          "Print-ready A4 PDF export",
        ],
        isPopular: false,
        isAnnual: false,
      },
      {
        title: "Professional",
        price: "$24",
        period: "month",
        description: "Adds AI invoice extraction from notes, receipts, and PDFs.",
        features: [
          "Everything in Starter",
          "AI extraction from text notes, receipts, PDFs, and CSVs",
          "Invoice status and payment tracking",
          "Priority email support",
        ],
        isPopular: true,
        isAnnual: true,
      },
      {
        title: "Enterprise",
        price: "$79",
        period: "month",
        description: "Higher-volume billing and dedicated onboarding.",
        features: [
          "Everything in Professional",
          "High-volume AI document extraction",
          "Dedicated onboarding support",
        ],
        isPopular: false,
        isAnnual: true,
      },
    ],
  };

  const currentPlans = plans[billingPeriod];

  function handleCtaClick(planMeta, flags = {}) {
    if (flags.openSignInFallback || !isSignedIn) {
      if (planMeta?.title === "Starter") {
        router.push("/signup");
        return;
      }
      router.push(`/login?from=${encodeURIComponent("/app/create-invoice")}`);
      return;
    }
    router.push("/app/create-invoice");
  }

  return (
    <section id="pricing" className={pricingStyles.section}>
      <div className={pricingStyles.container}>
        <div className={pricingStyles.headerContainer}>
          <h2 className={pricingStyles.title}>Plans</h2>
          <p className={pricingStyles.description}>
            Start free with manual invoicing, or enable AI document extraction
            when you need it.
          </p>

          <div className={pricingStyles.billingToggle}>
            <button
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              className={`${pricingStyles.billingButton} ${
                billingPeriod === "monthly"
                  ? pricingStyles.billingButtonActive
                  : pricingStyles.billingButtonInactive
              }`}
            >
              Monthly
            </button>

            <button
              type="button"
              onClick={() => setBillingPeriod("annual")}
              className={`${pricingStyles.billingButton} ${
                billingPeriod === "annual"
                  ? pricingStyles.billingButtonActive
                  : pricingStyles.billingButtonInactive
              }`}
            >
              <span>Annual</span>
              <span className={pricingStyles.billingBadge}>Save 20%</span>
            </button>
          </div>
        </div>

        <div className={pricingStyles.grid}>
          {currentPlans.map((plan) => (
            <PricingCard
              key={plan.title}
              {...plan}
              onCtaClick={handleCtaClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
