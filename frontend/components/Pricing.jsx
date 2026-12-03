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
            Most Popular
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
          <div className={pricingCardStyles.annualBadge}>Save 20% annually</div>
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
              {isPopular ? "Get started" : "Choose plan"}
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
              {title === "Starter" ? "Start free" : "Sign in to get started"}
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
        description: "For freelancers and solo projects getting started.",
        features: [
          "5 invoices per month",
          "Plain-text AI invoice parsing",
          "Clean A4 PDF export",
          "Saved business profile & logo",
          "USD & EUR currency support",
        ],
        isPopular: false,
      },
      {
        title: "Professional",
        price: "$29",
        period: "month",
        description: "For growing studios, consultants, and small teams.",
        features: [
          "Unlimited invoices",
          "Document, receipt & CSV AI parsing",
          "Custom stamp & digital signature",
          "Priority email support",
          "Invoice status & payment tracking",
          "Up to 3 team members",
        ],
        isPopular: true,
      },
      {
        title: "Enterprise",
        price: "$99",
        period: "month",
        description: "For organizations with custom billing workflows.",
        features: [
          "Everything in Professional",
          "Unlimited team members",
          "Custom approval workflows",
          "Dedicated onboarding support",
          "SLA guarantee",
          "Custom branding options",
        ],
        isPopular: false,
      },
    ],
    annual: [
      {
        title: "Starter",
        price: "$0",
        period: "month",
        description: "For freelancers and solo projects getting started.",
        features: [
          "5 invoices per month",
          "Plain-text AI invoice parsing",
          "Clean A4 PDF export",
          "Saved business profile & logo",
          "USD & EUR currency support",
        ],
        isPopular: false,
        isAnnual: false,
      },
      {
        title: "Professional",
        price: "$24",
        period: "month",
        description: "For growing studios, consultants, and small teams.",
        features: [
          "Unlimited invoices",
          "Document, receipt & CSV AI parsing",
          "Custom stamp & digital signature",
          "Priority email support",
          "Invoice status & payment tracking",
          "Up to 3 team members",
        ],
        isPopular: true,
        isAnnual: true,
      },
      {
        title: "Enterprise",
        price: "$79",
        period: "month",
        description: "For organizations with custom billing workflows.",
        features: [
          "Everything in Professional",
          "Unlimited team members",
          "Custom approval workflows",
          "Dedicated onboarding support",
          "SLA guarantee",
          "Custom branding options",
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
          <div className={pricingStyles.badge}>
            <span className={pricingStyles.badgeDot} />
            <span className={pricingStyles.badgeText}>Transparent Pricing</span>
          </div>

          <h2 className={pricingStyles.title}>
            Simple,{" "}
            <span className={pricingStyles.titleGradient}>Fair Pricing</span>
          </h2>
          <p className={pricingStyles.description}>
            Start free and upgrade as your billing grows. No hidden fees, no
            surprise charges.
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

        <div className={pricingStyles.additionalInfo}>
          <div className={pricingStyles.featuresCard}>
            <h3 className={pricingStyles.featuresTitle}>
              Included with every plan
            </h3>
            <div className={pricingStyles.featuresGrid}>
              {[
                "Secure cloud storage",
                "Mobile & tablet friendly",
                "Automatic tax calculations",
                "Reusable business profile",
                "USD & EUR support",
                "Print-ready A4 PDFs",
              ].map((feature) => (
                <div key={feature} className={pricingStyles.featureItem}>
                  <div className={pricingStyles.featureDot} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={pricingStyles.faqCta}>
          <p className={pricingStyles.faqText}>
            Need a custom plan for your team?{" "}
            <a
              href="mailto:support@prompttoinvoice.com?subject=PromptToInvoice%20Plan%20Inquiry"
              className={pricingStyles.contactLink}
            >
              Contact our team →
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
