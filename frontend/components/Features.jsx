"use client";

import React from "react";
import { featuresStyles } from "@/assets/dummyStyles";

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
  const features = [
    {
      title: "Notes & Receipt Parsing",
      desc: "Paste client notes or attach a receipt, PDF, or CSV to prefill client details, quantities, and line items into an editable draft.",
      icon: (
        <svg
          width="20"
          height="20"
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
      title: "Saved Business Profile",
      desc: "Save your company address, Tax ID (EIN or VAT), default tax rate, logo, stamp, and signature once and reuse them on every invoice.",
      icon: (
        <svg
          width="20"
          height="20"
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
      title: "A4 Print & PDF Export",
      desc: "Preview exact A4 print formatting with USD and EUR support, track invoice statuses, and print or save a PDF for your client.",
      icon: (
        <svg
          width="20"
          height="20"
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
          <h2 className={featuresStyles.title}>
            Everything needed to send accurate invoices
          </h2>

          <p className={featuresStyles.subtitle}>
            Go from rough project notes to a printable invoice with saved
            branding and automatic totals.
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
      </div>
    </section>
  );
};

export default Features;
