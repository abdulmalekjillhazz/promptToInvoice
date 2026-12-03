"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { featuresStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";

const FeatureCard = ({ title, desc, icon }) => (
  <div className={featuresStyles.featureCard}>
    <div className={featuresStyles.featureCardContent}>
      <div className={featuresStyles.featureCardIconContainer}>{icon}</div>
      <div className={featuresStyles.featureCardTextContainer}>
        <h3 className={featuresStyles.featureCardTitle}>{title}</h3>
        <p className={featuresStyles.featureCardDescription}>{desc}</p>
      </div>
    </div>
  </div>
);

const Features = () => {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const features = [
    {
      title: "Plain-Text & File Parsing",
      desc: "Paste messy client notes or upload a receipt, PDF, or CSV. We extract client details, quantities, and rates into an editable draft.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      title: "Saved Business Branding",
      desc: "Store your company address, Tax ID (EIN or VAT), default tax rate, logo, stamp, and signature once—every new invoice reuses them automatically.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
          <path d="M9 9v.01M9 13v.01M9 17v.01" />
        </svg>
      ),
    },
    {
      title: "Clean A4 Print & PDF Export",
      desc: "Review a print-accurate preview with USD and EUR support, update payment statuses, and save crisp A4 PDFs ready for your client.",
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" className={featuresStyles.section}>
      <div className={featuresStyles.container}>
        <div className={featuresStyles.headerContainer}>
          <div className={featuresStyles.badge}>
            <span className={featuresStyles.badgeDot} />
            <span className={featuresStyles.badgeText}>Thoughtful Workflow</span>
          </div>

          <h2 className={featuresStyles.title}>
            Built for{" "}
            <span className={featuresStyles.titleGradient}>Speed &amp; Clarity</span>
          </h2>

          <p className={featuresStyles.subtitle}>
            Everything you need to go from rough project notes to a clear,
            accurate invoice—without fighting bloated accounting spreadsheets.
          </p>
        </div>

        <div className={featuresStyles.featuresGrid}>
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              desc={feature.desc}
              icon={feature.icon}
            />
          ))}
        </div>

        <div className={featuresStyles.bottomCtaContainer}>
          <button
            type="button"
            onClick={() =>
              router.push(isSignedIn ? "/app/create-invoice" : "/signup")
            }
            className={featuresStyles.bottomCtaButton}
          >
            <span>
              {isSignedIn
                ? "Create your next invoice"
                : featuresStyles.bottomCtaButtonText}
            </span>
            <svg
              className={featuresStyles.bottomCtaButtonIcon}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Features;
