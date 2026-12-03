"use client";

import React, { useState } from 'react'
import { aiInvoiceModalStyles } from '@/assets/dummyStyles';
import AnimatedButton from '@/assets/GenerateBtn/Gbtn';

const AiInvoiceModal = ({ open, onClose, onGenerate, initialText = "" }) => {
  const [text, setText] = useState(initialText || "");
  const [selectedFiles, setSelectedFiles] = useState({
    referenceFile: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  function resetForm() {
    setText(initialText || "");
    setSelectedFiles({
      referenceFile: null,
    });
    setError("");
  }

  function handleClose() {
    resetForm();
    if (onClose) onClose();
  }

  async function handleGenerateClick() {
    setError("");
    const row = (text || "").trim();

    if (!row && !Object.values(selectedFiles).some(Boolean)) {
      setError("Add invoice details or attach a source file to generate an invoice.");
      return;
    }

    try {
      setLoading(true);

      const maybePromise = onGenerate && onGenerate(row, selectedFiles);

      if (maybePromise && typeof maybePromise.then === "function") {
        await maybePromise;
      }
      resetForm();
    } catch (err) {
      console.error("onGenerate handler failed:", err);
      const msg =
        err &&
        (err.message ||
          (typeof err === "string" ? err : JSON.stringify(err)));

      setError(msg || "Failed to generate. Try again");
    } finally {
      setLoading(false);
    }
  }

  function handleFileSelected(field, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");

    const allowedExtensions = /\.(pdf|jpe?g|png|webp|txt|csv)$/i;
    if (!allowedExtensions.test(file.name)) {
      setError("Choose PDF, JPG, PNG, WebP, TXT, or CSV files only.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Each uploaded file must be 5 MB or smaller.");
      return;
    }
    setSelectedFiles({ referenceFile: file });
  }

  return (
    <div className={aiInvoiceModalStyles.overlay}>
      <div
        className={aiInvoiceModalStyles.backdrop}
        onClick={handleClose}
      ></div>

      <div className={aiInvoiceModalStyles.modal}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className={aiInvoiceModalStyles.title}>Create Invoice with AI</h3>
            <p className={aiInvoiceModalStyles.description}>
              Paste notes or upload a receipt, PDF, or CSV. We will extract the
              seller, client, line items, and prices into a draft.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={handleClose}
            className={aiInvoiceModalStyles.closeButton}
          >
            ✕
          </button>
        </div>

        <div className="mt-4">
          <label className={aiInvoiceModalStyles.label}>
            Invoice details or notes
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Add any context or instructions for the attached file(s), or paste invoice details here.

Example: Make an invoice from this receipt. Use today's date and set payment due in 14 days.`}
            rows={8}
            className={aiInvoiceModalStyles.textarea}
          ></textarea>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <p className={aiInvoiceModalStyles.label}>Invoice source</p>
            <p className="text-xs text-gray-500">Upload one image or document. We will read all invoice details from it.</p>
          </div>
          {(() => {
            const slot = { field: "referenceFile", title: "Invoice source" };
            const file = selectedFiles.referenceFile;
            return (
              <div
                key={slot.field}
                className="rounded-lg border border-gray-200 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-700">
                      {slot.title}
                    </p>
                    {file && (
                      <p className="mt-1 truncate text-xs text-indigo-700">
                        {file.name}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <label
                      htmlFor={`ai-invoice-${slot.field}`}
                      className="inline-flex cursor-pointer items-center rounded-md border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      {file ? "Replace file" : "Choose file"}
                    </label>
                    <input
                      id={`ai-invoice-${slot.field}`}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv,application/pdf,image/jpeg,image/png,image/webp,text/plain,text/csv"
                      onChange={(event) => handleFileSelected(slot.field, event)}
                      className="sr-only"
                    />
                    {file && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedFiles((current) => ({
                            ...current,
                            [slot.field]: null,
                          }))
                        }
                        className="text-xs text-rose-600 hover:text-rose-700"
                        aria-label={`Remove ${slot.title} file`}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
          <p className="text-xs text-gray-500">
            PDF, JPG, PNG, WebP, TXT, or CSV | one file | 5 MB maximum.
            Files are sent to Gemini for extraction and are not saved by this app.
          </p>
          <p className="text-xs text-gray-500">
            Saved business logo, stamp, and signature are reused automatically.
            If any are missing, add them in the invoice editor before printing or saving as PDF.
          </p>
        </div>

        {error && (
          <div className={aiInvoiceModalStyles.error} role="alert">
            {String(error)
              .split("\n")
              .map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            {(/quota|exhausted|resource_exhausted/i.test(String(error)) && (
              <div style={{ marginTop: 8, fontSize: 13, color: "#374151" }}>
                Tip: AI is temporarily unavailable (quota). Try again in a few
                minutes, or create the invoice manually.
              </div>
            )) || null}
          </div>
        )}

        <div className={aiInvoiceModalStyles.actions}>
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className={aiInvoiceModalStyles.cancelButton}
          >
            Cancel
          </button>
          <AnimatedButton
            onClick={handleGenerateClick}
            isLoading={loading}
            disabled={loading}
            label="Generate draft"
          />
        </div>
      </div>
    </div>
  );
};

export default AiInvoiceModal;
