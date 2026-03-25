"use client";

import React, { useState, useEffect } from "react";
import type { ExtractionResult } from "@/lib/types";

// Reuse the puter logic from text-panel.tsx
declare const puter: any;
declare const mermaid: any;

interface OutputTabProps {
  result: ExtractionResult;
}

export function OutputTab({ result }: OutputTabProps) {
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [localNotes, setLocalNotes] = useState<any>((result as any).structuredNotes || null);

  const [isGeneratingFlowchart, setIsGeneratingFlowchart] = useState(false);
  const [flowchartError, setFlowchartError] = useState("");
  const [generatedFlowchart, setGeneratedFlowchart] = useState<string | null>(null);

  useEffect(() => {
    if (generatedFlowchart && typeof mermaid !== 'undefined') {
      try {
        mermaid.initialize({ startOnLoad: true, theme: 'dark' });
        const container = document.getElementById("flowchart");
        if (container) {
          container.innerHTML = `<div class="mermaid">${generatedFlowchart}</div>`;
          mermaid.run({ querySelector: '.mermaid' });
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [generatedFlowchart]);

  const generateNotes = async () => {
    if (!result.correctedText) return;
    setIsGeneratingNotes(true);
    setNotesError("");
    try {
      const prompt = `Convert the following corrected text into structured exam-ready notes.

Requirements:
* Use clear headings
* Use bullet points
* Keep it concise
* Highlight key terms
* Organize logically for revision

---
Return STRICTLY in this structured format:

STRUCTURED_NOTES:
TITLE: <main topic>

HEADINGS:
* <heading 1>
  * <point>
  * <point>
* <heading 2>
  * <point>
  * <point>

KEY_TERMS:
* <term>: <short meaning>
* <term>: <short meaning>

SUMMARY:
<2-3 line summary>

---
Do NOT include extra text.

Text:
${result.correctedText}`;

      const response = await puter.ai.chat(prompt);
      const text = typeof response === 'string' ? response : response?.message?.content || response?.text || response?.toString() || JSON.stringify(response);

      const titleMatch = text.match(/TITLE:\s*(.+)/i);
      const headingsMatch = text.match(/HEADINGS:\s*([\s\S]*?)(?=KEY_TERMS:)/i);
      const keyTermsMatch = text.match(/KEY_TERMS:\s*([\s\S]*?)(?=SUMMARY:)/i);
      const summaryMatch = text.match(/SUMMARY:\s*([\s\S]*)/i);

      if (titleMatch && headingsMatch && keyTermsMatch && summaryMatch) {
         const headingsBlock = headingsMatch[1].trim();
         const headings: { heading: string; points: string[] }[] = [];
         let currentHeading = "";
         let currentPoints: string[] = [];

         headingsBlock.split('\n').forEach((line: string) => {
           const t = line.trim();
           if (!t) return;
           if (line.startsWith('*') && !line.startsWith(' *') && !line.startsWith('  *')) {
             if (currentHeading) headings.push({ heading: currentHeading, points: currentPoints });
             currentHeading = t.replace(/^[-*•]\s*/, '').trim();
             currentPoints = [];
           } else {
             const cleanPoint = t.replace(/^[-*•]\s*/, '').trim();
             if (cleanPoint) currentPoints.push(cleanPoint);
           }
         });
         if (currentHeading) headings.push({ heading: currentHeading, points: currentPoints });

         const termsBlock = keyTermsMatch[1].trim();
         const keyTerms = termsBlock.split('\n')
           .map((line: string) => line.trim())
           .filter((line: string) => line.length > 0)
           .map((line: string) => {
             const cleanLine = line.replace(/^[-*•]\s*/, '');
             const parts = cleanLine.split(':');
             if (parts.length >= 2) return { term: parts[0].trim(), meaning: parts.slice(1).join(':').trim() };
             return null;
           })
           .filter(Boolean);

         setLocalNotes({
           title: titleMatch[1].trim(),
           headings,
           keyTerms,
           summary: summaryMatch[1].trim()
         });
      } else {
         setNotesError("Format mismatch. Raw output:\n" + text.slice(0,100)+"...");
      }
    } catch (e) {
      setNotesError("Could not generate notes. AI Service Error.");
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  const generateFlowchart = async () => {
    if (!result.correctedText) return;
    setIsGeneratingFlowchart(true);
    setFlowchartError("");
    setGeneratedFlowchart(null);
    try {
      const prompt = `Convert the following text into a logical step-by-step process.

Return ONLY steps in order.

Format:

STEP 1: ...
STEP 2: ...
STEP 3: ...
STEP 4: ...

Keep steps short and clear.

Text:
${result.correctedText}`;

      const response = await puter.ai.chat(prompt);
      const text = typeof response === 'string' ? response : (response?.message?.content || response?.text || response?.toString() || JSON.stringify(response));

      const stepLines = text.split('\n')
        .map((l: string) => l.trim())
        .filter((l: string) => l.match(/^STEP\s*\d+:/i));

      if (stepLines.length > 0) {
        let mermaidStr = 'flowchart TD\n';
        for (let i = 0; i < stepLines.length; i++) {
          const content = stepLines[i].replace(/^STEP\s*\d+:\s*/i, '').trim().replace(/"/g, "'");
          // Format using custom mermaid node syntax like A[Step 1]
          mermaidStr += `N${i}["${content}"]\n`;
          if (i > 0) {
            mermaidStr += `N${i-1} --> N${i}\n`;
          }
        }
        setGeneratedFlowchart(mermaidStr);
      } else {
        setFlowchartError("Could not generate flowchart");
      }
    } catch (e) {
      setFlowchartError("Could not generate flowchart");
    } finally {
      setIsGeneratingFlowchart(false);
    }
  };

  return (
    <div className="animate-fade-in text-[var(--text)] max-w-4xl w-full">
      <h1 className="text-2xl font-bold mb-6 border-b border-[var(--border)] pb-4">
        Output Generation
      </h1>

      <div className="glass-panel p-6 flex flex-col items-start gap-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[#a855f7] bg-[#a855f7]/10 p-2 rounded-lg">📖</span>
          <h2 className="text-xl font-semibold ">Summary</h2>
        </div>

        {!localNotes ? (
          <div className="w-full">
            {notesError && <p className="text-red-400 text-sm mb-4">⚠ {notesError}</p>}
            <button
              onClick={generateNotes}
              disabled={isGeneratingNotes || !result.correctedText}
              className={`bg-gradient-primary text-white font-medium py-3 px-6 rounded-xl shadow-lg transition-all flex items-center gap-2 ${
                isGeneratingNotes ? "opacity-50 cursor-not-allowed" : "bg-gradient-hover glow-btn"
              }`}
            >
              <span>✨</span> {isGeneratingNotes ? "Generating..." : "Generate Summary"}
            </button>
          </div>
        ) : (
          <div className="w-full flex justify-between items-start mt-4">
            <div className="flex-1 w-full bg-[#1e1e2d]/50 p-6 rounded-xl border border-[var(--border)]">
              <h3 className="text-xl font-bold text-[var(--purple)] mb-4">{localNotes.title}</h3>
              
              <div className="space-y-6">
                {localNotes.headings.map((heading: any, idx: number) => (
                  <div key={idx} className="flex flex-col gap-2">
                    <h4 className="font-semibold text-[var(--cyan)]">{heading.heading}</h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text)]">
                      {heading.points.map((pt: string, i: number) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}

                {localNotes.keyTerms.length > 0 && (
                  <div className="border-t border-[var(--border)] pt-4">
                    <h4 className="text-xs uppercase tracking-widest text-[#94a3b8] mb-3">Key Terms</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {localNotes.keyTerms.map((term: any, idx: number) => (
                        <div key={idx} className="bg-[#12131a] p-3 rounded-lg border border-[#262738]">
                          <span className="text-sm font-bold text-[var(--purple)] block mb-1">{term.term}</span>
                          <span className="text-xs text-[var(--text-dim)]">{term.meaning}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="mt-4 p-4 bg-gradient-to-r from-[#12131a] to-transparent border-l-2 border-[#3b82f6]">
                  <span className="text-xs uppercase tracking-widest text-[#94a3b8] block mb-2">Summary</span>
                  <p className="text-sm italic text-gray-300">{localNotes.summary}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FLOWCHART SECTION */}
      <div className="glass-panel p-6 flex flex-col items-start gap-4 mt-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[#06b6d4] bg-[#06b6d4]/10 p-2 rounded-lg">⎈</span>
          <h2 className="text-xl font-semibold ">Flowchart Visualization</h2>
        </div>

        {!generatedFlowchart ? (
          <div className="w-full">
            {flowchartError && <p className="text-red-400 text-sm mb-4">⚠ {flowchartError}</p>}
            <button
              onClick={generateFlowchart}
              disabled={isGeneratingFlowchart || !result.correctedText}
              className={`bg-gradient-primary text-white font-medium py-3 px-6 rounded-xl shadow-lg transition-all flex items-center gap-2 ${
                isGeneratingFlowchart ? "opacity-50 cursor-not-allowed" : "bg-gradient-hover glow-btn"
              }`}
            >
              <span>✨</span> {isGeneratingFlowchart ? "Generating..." : "Generate Flowchart"}
            </button>
          </div>
        ) : (
          <div className="w-full bg-[#1e1e2d]/50 p-6 rounded-xl border border-[var(--border)] overflow-x-auto min-h-[200px] flex items-center justify-center">
            <div id="flowchart" className="w-full h-full flex items-center justify-center"></div>
          </div>
        )}
      </div>
    </div>
  );
}
