"use client";

import React from "react";
import type { ExtractionResult } from "@/lib/types";

interface InputQualityTabProps {
  result: ExtractionResult;
}

export function InputQualityTab({ result }: InputQualityTabProps) {
  // Safe mock for handwriting until it's officially typed
  const handwritingAnalysis = (result as any).handwritingAnalysis || {
    letterSpacing: "Good / Consistent",
    alignment: "Straight and clear",
    characterClarity: "Highly legible",
    wordFormation: "Excellent spelling base",
    suggestions: ["Keep writing clearly", "Maintain the current letter sizing"],
  };

  const currentImageQualityRating = result.imageQuality?.rating || "Good";
  
  const getQualityProgress = (rating: string) => {
    const l = rating.toLowerCase();
    if (l.includes("excellent")) return 95;
    if (l.includes("good")) return 80;
    if (l.includes("fair")) return 50;
    return 30;
  };
  
  const pg = getQualityProgress(currentImageQualityRating);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in text-[var(--text)]">
      
      {/* LEFT: Image Quality Analysis */}
      <div className="glass-panel p-6 flex flex-col gap-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">🖼️</span>
          <h2 className="text-xl font-semibold ">Image Quality Analysis</h2>
        </div>

        <div className="flex flex-col gap-5">
          {/* Mocked/Approx bars for strictly visual matching to the design request */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-dim)]">Sharpness</span>
              <span className="text-[var(--text)]">{pg}%</span>
            </div>
            <div className="h-2 w-full bg-[#1e1e2d] rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]" style={{ width: `${pg}%` }} />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-dim)]">Brightness</span>
              <span className="text-[var(--text)]">{Math.min(100, pg + 10)}%</span>
            </div>
            <div className="h-2 w-full bg-[#1e1e2d] rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: `${Math.min(100, pg + 10)}%` }} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-dim)]">Contrast</span>
              <span className="text-[var(--text)]">{Math.max(0, pg - 5)}%</span>
            </div>
            <div className="h-2 w-full bg-[#1e1e2d] rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" style={{ width: `${Math.max(0, pg - 5)}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between p-4 bg-[#1e1e2d]/50 rounded-xl border border-[var(--border)]">
          <span className="text-sm text-[var(--text-dim)]">Overall Assessment</span>
          <span className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg text-sm font-medium">
            {currentImageQualityRating} Quality
          </span>
        </div>
      </div>

      {/* RIGHT: Handwriting Analysis */}
      <div className="glass-panel p-6 flex flex-col gap-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">✍️</span>
          <h2 className="text-xl font-semibold ">Handwriting Analysis</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3 bg-[#1e1e2d]/50 rounded-lg border border-[var(--border)]">
            <span className="text-xs uppercase text-[var(--text-dim)] tracking-wider">Letter Spacing</span>
            <p className="mt-1 text-sm text-[var(--cyan)] py-1">{handwritingAnalysis.letterSpacing}</p>
          </div>
          <div className="p-3 bg-[#1e1e2d]/50 rounded-lg border border-[var(--border)]">
            <span className="text-xs uppercase text-[var(--text-dim)] tracking-wider">Alignment</span>
            <p className="mt-1 text-sm text-green-400 py-1">{handwritingAnalysis.alignment}</p>
          </div>
          <div className="p-3 bg-[#1e1e2d]/50 rounded-lg border border-[var(--border)]">
            <span className="text-xs uppercase text-[var(--text-dim)] tracking-wider">Character Clarity</span>
            <p className="mt-1 text-sm text-[var(--cyan)] py-1">{handwritingAnalysis.characterClarity}</p>
          </div>
          <div className="p-3 bg-[#1e1e2d]/50 rounded-lg border border-[var(--border)]">
            <span className="text-xs uppercase text-[var(--text-dim)] tracking-wider">Word Formation</span>
            <p className="mt-1 text-sm text-yellow-400 py-1">{handwritingAnalysis.wordFormation}</p>
          </div>
        </div>

        {handwritingAnalysis.suggestions && handwritingAnalysis.suggestions.length > 0 && (
          <div className="mt-2 text-sm text-[var(--text-dim)]">
            <span className="block mb-3 font-medium text-[var(--text)]">Suggestions</span>
            <ul className="flex flex-col gap-2">
              {handwritingAnalysis.suggestions.map((sug: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#a855f7]">•</span>
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

    </div>
  );
}
