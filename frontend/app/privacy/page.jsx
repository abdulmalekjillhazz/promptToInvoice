import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy | PromptToInvoice",
};

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              How PromptToInvoice handles your account, invoices, and uploaded
              files.
            </p>
          </div>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              1. Information We Store
            </h2>
            <p>
              We store the account information, business profile details,
              branding assets, and invoices you save so you can access and print
              them whenever you sign in.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              2. AI Document Parsing
            </h2>
            <p>
              When you attach a receipt, PDF, or text note for AI invoice
              creation, it is sent solely to extract structured invoice fields
              and is not retained by the source uploader after extraction.
            </p>
          </section>

          <section className="space-y-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-lg font-semibold text-slate-900">
              3. Data Control
            </h2>
            <p>
              You can update or remove your business assets and delete invoices
              from your workspace at any time.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
