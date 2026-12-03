"use client";

import React from "react";

const StatusIcons = {
  paid: ({ className = "w-3 h-3" }) => (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  unpaid: ({ className = "w-3 h-3" }) => (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  overdue: ({ className = "w-3 h-3" }) => (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  draft: ({ className = "w-3 h-3" }) => (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

const StatusBadge = ({
  status = "",
  size = "default",
  showIcon = true,
}) => {
  const s = (status || "").toLowerCase();

  const statusConfig = {
    paid: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-200",
      icon: "paid",
    },
    unpaid: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-200",
      icon: "unpaid",
    },
    overdue: {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-200",
      icon: "overdue",
    },
    draft: {
      bg: "bg-slate-100",
      text: "text-slate-700",
      border: "border-slate-200",
      icon: "draft",
    },
    default: {
      bg: "bg-slate-100",
      text: "text-slate-700",
      border: "border-slate-200",
      icon: "draft",
    },
  };

  const config = statusConfig[s] || statusConfig.default;
  const IconComponent = StatusIcons[config.icon] || StatusIcons.draft;

  const sizeClasses = {
    small: "px-2 py-0.5 text-xs gap-1",
    default: "px-2.5 py-1 text-xs sm:text-sm gap-1.5",
    large: "px-3.5 py-1.5 text-sm gap-2",
  };

  return (
    <div
      className={`inline-flex items-center ${
        sizeClasses[size] || sizeClasses.default
      } rounded-full font-medium
      ${config.bg} ${config.text} border ${config.border} transition-colors`}
    >
      {showIcon && (
        <span className="flex items-center shrink-0">
          <IconComponent className="w-3 h-3" />
        </span>
      )}

      <span className="font-semibold tracking-wide first-letter:uppercase">
        {status || "draft"}
      </span>
    </div>
  );
};

export function StatusWithCount({ status, count, size = "default" }) {
  return (
    <div className="inline-flex items-center gap-2 group">
      <StatusBadge status={status} size={size} />

      {count !== undefined && (
        <span
          className="text-xs text-gray-500 font-medium bg-gray-100
          px-2 py-1 rounded-full group-hover:bg-gray-200 transition-colors duration-200"
        >
          {count}
        </span>
      )}
    </div>
  );
}

export default StatusBadge;
