"use client";

import React from "react";

export function ProcessingView() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 bg-[#030308]/90 backdrop-blur-sm inset-0 absolute z-50">
      <div className="animate-fade-in flex flex-col items-center">
        {/* Simple spinner matching the provided dark neon style */}
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-[#a855f7] animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-b-2 border-l-2 border-[#06b6d4] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          <div className="absolute inset-4 rounded-full border-t-2 border-[#3b82f6] animate-spin" style={{ animationDuration: '2s' }}></div>
        </div>
        
        <h2 className="text-2xl font-bold text-[var(--text)] mb-2 tracking-wide">
          Analyzing Document...
        </h2>
        <p className="text-[var(--text-dim)]">
          AI is processing your file
        </p>
      </div>
    </div>
  );
}
