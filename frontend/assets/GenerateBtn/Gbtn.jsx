"use client";

import React from "react";
import "./Gbtn.css";

export default function AnimatedButton({
  isLoading = false,
  onClick,
  disabled = false,
  label = "Generate draft",
}) {
  return (
    <div className="generate-button-wrapper">
      <button
        className="generate-button"
        onClick={onClick}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        type="button"
      >
        <div className={`loader ${isLoading ? "visible" : ""}`}>
          <div className="spinner" />
        </div>

        <span className="text-button">{isLoading ? "Generating..." : label}</span>
      </button>
    </div>
  );
}
