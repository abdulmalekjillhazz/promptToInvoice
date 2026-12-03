import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Terms of Service — PromptToInvoice",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-28 pb-16">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
          <div>
            <Link
              href="/"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              ← Back to home
            </Link>
            <h1 className="mt-3 text-3xl font-bold text-slate-900 tracking-tight">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Clear terms for using PromptToInvoice.
            </p>
          </div>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              1. Using the Service
            </h2>
            <p>
              PromptToInvoice helps you draft, manage, and export invoices from
              plain text or uploaded reference documents. You remain responsible
              for verifying invoice numbers, tax rates, totals, and client
              details before sending them to clients.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              2. Your Content &amp; Account
            </h2>
            <p>
              You retain full ownership of your business profile, logos,
              signatures, stamps, and invoice records. Please keep your account
              credentials secure and accurate.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              3. Availability
            </h2>
            <p>
              We work to keep invoicing and AI extraction reliable at all times,
              and you can always create or edit invoices manually if AI
              extraction is temporarily unavailable.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
