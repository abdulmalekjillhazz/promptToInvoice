"use client";

import React from "react";
import Link from "next/link";
import { footerStyles } from "@/assets/dummyStyles";

const Footer = () => {
  return (
    <footer className={footerStyles.footer}>
      <div className={footerStyles.container}>
        <div className={footerStyles.copyright}>
          &copy; {new Date().getFullYear()} PromptToInvoice. Built for clear,
          human-friendly billing.
        </div>

        <div className={footerStyles.links}>
          <Link href="/terms" className={footerStyles.link}>
            Terms
          </Link>
          <Link href="/privacy" className={footerStyles.link}>
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
