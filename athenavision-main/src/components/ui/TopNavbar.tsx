"use client";

import React from "react";

interface TopNavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  fileName: string | null;
  onNewFile: () => void;
}

export function TopNavbar({ activeTab, onTabChange, fileName, onNewFile }: TopNavbarProps) {
  const tabs = [
    { id: "text", label: "Text Analysis" },
    { id: "input", label: "Input Quality" },
    { id: "output", label: "Output" },
  ];

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
      {/* Left: Branding */}
      <div className="flex items-center gap-2">
        <span className="text-xl">✨</span>
        <h1 className="text-[var(--text)] font-semibold tracking-wide">
          AI Document Intelligence
        </h1>
      </div>

      {/* Center: Tabs */}
      <div className="flex items-center gap-2 bg-[#00000040] p-1 rounded-full border border-[var(--border)] hidden md:flex">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                isActive
                  ? "bg-[#2d1b4e] text-[#c084fc] shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                  : "text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-white/5"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right: File info & New File */}
      <div className="flex items-center gap-4">
        {fileName && (
          <span className="text-sm text-[var(--text-dim)] hidden sm:block max-w-[200px] truncate">
            {fileName}
          </span>
        )}
        <button
          onClick={onNewFile}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[#1e1e2d] hover:bg-[#2a2a3d] transition-colors"
        >
          <span>↑</span>
          New File
        </button>
      </div>
    </div>
  );
}
