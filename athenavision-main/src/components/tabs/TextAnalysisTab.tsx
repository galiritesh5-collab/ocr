"use client";

import React from "react";
import type { ExtractionResult } from "@/lib/types";

interface TextAnalysisTabProps {
  result: ExtractionResult;
}

export function TextAnalysisTab({ result }: TextAnalysisTabProps) {
  return (
    <div className="flex flex-col gap-6 animate-fade-in text-[var(--text)]">
      {/* TEXT COMPARISON */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">📄</span>
          <h2 className="text-xl font-semibold ">Text Comparison</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-panel p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
              <h3 className="font-medium">Original Text</h3>
            </div>
            <pre className="text-sm leading-relaxed text-[var(--text-dim)] bg-[#1e1e2d]/50 p-4 rounded-xl border border-[var(--border)] break-words whitespace-pre-wrap">
              {/* Highlight logic for differences could go here, for now raw text or basic highlighted text */}
              {result.originalText || "No original text available."}
            </pre>
          </div>
          
          <div className="glass-panel p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
              <h3 className="font-medium">Corrected Text</h3>
            </div>
            <pre className="text-sm leading-relaxed bg-[#1e1e2d]/50 p-4 rounded-xl border border-[var(--border)] break-words whitespace-pre-wrap">
              {result.correctedText || "No corrected text available."}
            </pre>
          </div>
        </div>
        
        {(!result.corrections || result.corrections.length === 0) && (
          <div className="w-full text-center py-4 text-[var(--text-dim)] font-medium text-sm">
            No corrections in the text
          </div>
        )}
      </div>

      {/* CORRECTIONS WITH CONFIDENCE */}
      {result.corrections && result.corrections.length > 0 && (
        <div className="glass-panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">✓</span>
            <h2 className="text-xl font-semibold ">Corrections with Confidence</h2>
          </div>
          
          <div className="flex flex-col gap-3">
            {result.corrections.map((corr, idx) => {
              const confidenceColor = 
                corr.confidence > 90 ? "bg-green-500 text-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" :
                corr.confidence > 75 ? "bg-yellow-500 text-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]" :
                "bg-red-500 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]";
              
              const percentColor = 
                corr.confidence > 90 ? "text-green-500" :
                corr.confidence > 75 ? "text-yellow-500" :
                "text-red-500";

              return (
                <div key={idx} className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-[var(--border)] bg-[#1e1e2d]/30 hover:bg-[#1e1e2d]/60 transition-colors">
                  <div className="flex flex-wrap items-center gap-2 text-sm ">
                    <span className="text-red-400 opacity-90">{corr.original}</span>
                    <span className="text-[var(--text-dim)]">→</span>
                    <span className="text-green-400">{corr.correct}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full sm:w-48">
                    <div className="h-2 w-full bg-[#1e1e2d] rounded-full overflow-hidden border border-[var(--border)]">
                      <div className={`h-full ${confidenceColor.split(' ')[0]}`} style={{ width: `${corr.confidence}%` }} />
                    </div>
                    <span className={`text-xs font-bold w-12 text-right ${percentColor}`}>{corr.confidence}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* OVERALL ACCURACY */}
      {result.overallAccuracy !== undefined && (
        <div className="glass-panel p-6 w-full md:w-80 border border-[var(--border)]">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">🎯</span>
            <h2 className="text-xl font-semibold ">Overall Accuracy</h2>
          </div>
          
          <div className="flex justify-center items-center py-4">
            <div className="relative w-40 h-40 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90">
                 <circle cx="80" cy="80" r="70" className="stroke-[#1e1e2d] fill-none" strokeWidth="12" />
                 <circle cx="80" cy="80" r="70" className="stroke-yellow-400 fill-none drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" strokeWidth="12" strokeDasharray="439.8" strokeDashoffset={439.8 - (439.8 * result.overallAccuracy) / 100} style={{ transition: 'stroke-dashoffset 1s ease-in-out' }} />
               </svg>
               <div className="absolute flex flex-col items-center">
                 <span className="text-4xl font-bold">{result.overallAccuracy}</span>
                 <span className="text-sm text-[var(--text-dim)]">/ 100</span>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
