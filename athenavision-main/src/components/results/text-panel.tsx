"use client";

import { useCallback, useState } from "react";
import type { ExtractionResult, StructuredNotes } from "@/lib/types";

declare const puter: any;

interface TextPanelProps {
  result: ExtractionResult;
}

export function TextPanel({ result }: TextPanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [rawText, setRawText] = useState(result.text);
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [localNotes, setLocalNotes] = useState<StructuredNotes | null>(
    result.structuredNotes || null
  );

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(result.text);
  }, [result]);

  const handleExport = useCallback(() => {
    // Merge localNotes into export result if present
    const exportData = { ...result };
    if (localNotes && !exportData.structuredNotes) {
      exportData.structuredNotes = localNotes;
    }
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extraction-result.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [result, localNotes]);

  const getQualityColor = (rating: string) => {
    const r = rating.toLowerCase();
    if (r.includes("excellent")) return "text-cyan-400 border-cyan-400 bg-cyan-400/10";
    if (r.includes("good")) return "text-green-400 border-green-400 bg-green-400/10";
    if (r.includes("fair")) return "text-yellow-400 border-yellow-400 bg-yellow-400/10";
    return "text-red-400 border-red-400 bg-red-400/10"; // poor
  };

  const getHandwritingColor = (val: string) => {
    const v = val.toLowerCase();
    if (v.includes("clear") || v.includes("consistent") || v.includes("straight") || v.includes("proper")) return "text-green-400";
    if (v.includes("moderate") || v.includes("slightly")) return "text-yellow-400";
    if (v.includes("poor") || v.includes("heavily") || v.includes("inconsistent") || v.includes("irregular")) return "text-red-400";
    return "text-cyan-400";
  };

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
         // Parse headings manually to capture subsets
         const headingsBlock = headingsMatch[1].trim();
         const headings: { heading: string; points: string[] }[] = [];
         let currentHeading = "";
         let currentPoints: string[] = [];

         headingsBlock.split('\n').forEach((line: string) => {
           const t = line.trim();
           if (!t) return;
           
           // If line starts with * and has no leading spaces, treat as heading
           if (line.startsWith('*')) {
             if (currentHeading) {
               headings.push({ heading: currentHeading, points: currentPoints });
             }
             currentHeading = t.replace(/^[-*•]\s*/, '').trim();
             currentPoints = [];
           } else if (t.startsWith('*') || t.startsWith('-') || t.startsWith('•')) {
             currentPoints.push(t.replace(/^[-*•]\s*/, '').trim());
           } else if (currentHeading && t.length > 0) {
             currentPoints.push(t.trim());
           }
         });
         if (currentHeading) {
           headings.push({ heading: currentHeading, points: currentPoints });
         }

         const termsBlock = keyTermsMatch[1].trim();
         const keyTerms = termsBlock.split('\n')
           .map((line: string) => line.trim())
           .filter((line: string) => line.length > 0)
           .map((line: string) => {
             const cleanLine = line.replace(/^[-*•]\s*/, '');
             const parts = cleanLine.split(':');
             if (parts.length >= 2) {
               return { term: parts[0].trim(), meaning: parts.slice(1).join(':').trim() };
             }
             return null;
           })
           .filter(Boolean) as { term: string; meaning: string }[];

         setLocalNotes({
           title: titleMatch[1].trim(),
           headings,
           keyTerms,
           summary: summaryMatch[1].trim()
         });
      } else {
         setNotesError("Could not generate structured notes");
      }
    } catch (e) {
      setNotesError("Could not generate structured notes");
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div
        className="glass flex items-center justify-between px-4 py-2"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-3">
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.15em]"
            style={{ color: "var(--text-dim)" }}
          >
            AI Analysis
          </span>
          {result.parseError && (
            <button
              type="button"
              onClick={() => setIsEditing(!isEditing)}
              className="rounded px-2 py-0.5 text-[10px] transition-all glass"
              style={{
                border: "1px solid var(--border)",
                color: "var(--text-dim)",
              }}
            >
              {isEditing ? "Done editing" : "Edit"}
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        {result.parseError ? (
          <>
            <div className="p-3 rounded-lg border border-red-500/50 bg-red-500/10 text-red-400 text-sm font-medium flex items-center gap-2">
              <span className="text-xl">⚠</span> AI response format error. Showing raw output.
            </div>
            {isEditing ? (
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full h-full min-h-[400px] bg-transparent text-sm leading-relaxed outline-none "
                style={{ color: "var(--text)" }}
              />
            ) : (
              <pre
                className="whitespace-pre-wrap break-words text-sm leading-relaxed "
                style={{ color: "var(--text)" }}
              >
                {rawText}
              </pre>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* 1. Image Quality */}
            <div className={`p-4 rounded-xl border ${getQualityColor(result.imageQuality?.rating || "")}`}>
              <div className="text-xs uppercase tracking-widest opacity-80 mb-1">Image Quality</div>
              <div className="flex items-baseline gap-3">
                <span className="text-xl font-bold">{result.imageQuality?.rating}</span>
                <span className="text-sm opacity-90">{result.imageQuality?.reason}</span>
              </div>
            </div>

            {/* 2. Handwriting Analysis */}
            {result.handwritingAnalysis && (
              <div className="glass p-5 rounded-xl flex flex-col gap-4 animate-fade-in" style={{ border: "1px solid rgba(0,240,255,0.2)" }}>
                <div className="text-xs uppercase tracking-widest text-cyan-400/80">Handwriting Analysis</div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-gray-500">Letter Spacing</span>
                    <span className={`text-sm font-medium ${getHandwritingColor(result.handwritingAnalysis.letterSpacing)}`}>
                      {result.handwritingAnalysis.letterSpacing}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-gray-500">Alignment</span>
                    <span className={`text-sm font-medium ${getHandwritingColor(result.handwritingAnalysis.alignment)}`}>
                      {result.handwritingAnalysis.alignment}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-gray-500">Character Clarity</span>
                    <span className={`text-sm font-medium ${getHandwritingColor(result.handwritingAnalysis.characterClarity)}`}>
                      {result.handwritingAnalysis.characterClarity}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-gray-500">Word Formation</span>
                    <span className={`text-sm font-medium ${getHandwritingColor(result.handwritingAnalysis.wordFormation)}`}>
                      {result.handwritingAnalysis.wordFormation}
                    </span>
                  </div>
                </div>

                {result.handwritingAnalysis.suggestions && result.handwritingAnalysis.suggestions.length > 0 && (
                  <div className="mt-2 p-3 bg-black/20 rounded-lg">
                    <span className="text-[10px] uppercase text-gray-500 block mb-2">Suggestions</span>
                    <ul className="list-disc pl-4 space-y-1">
                      {result.handwritingAnalysis.suggestions.map((sug, idx) => (
                        <li key={idx} className="text-sm text-gray-300">{sug}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* 3 & 4. Text Comparison */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="glass p-4 rounded-xl flex flex-col gap-2" style={{ border: "1px solid var(--border)" }}>
                <div className="text-xs uppercase tracking-widest text-red-400/80">Original Text</div>
                <div className="text-sm leading-relaxed whitespace-pre-wrap " style={{ color: "var(--text-dim)" }}>
                  {result.originalText}
                </div>
              </div>
              <div className="glass p-4 rounded-xl flex flex-col gap-2" style={{ border: "1px solid rgba(0,240,255,0.2)" }}>
                <div className="text-xs uppercase tracking-widest text-cyan-400/80">Corrected Text</div>
                <div className="text-sm leading-relaxed whitespace-pre-wrap " style={{ color: "var(--text)" }}>
                  {result.correctedText}
                </div>
              </div>
            </div>

            {/* 5. Corrections List */}
            {result.corrections && result.corrections.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-dim)" }}>
                  Corrections ({result.corrections.length})
                </div>
                <div className="flex flex-col gap-2">
                  {result.corrections.map((corr, idx) => (
                    <div key={idx} className="glass p-3 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ border: "1px solid rgba(255,0,170,0.2)" }}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-sm text-red-400 line-through truncate" title={corr.original}>{corr.original}</span>
                        <span className="text-sm text-cyan-400">→</span>
                        <span className="text-sm text-green-400 truncate" title={corr.correct}>{corr.correct}</span>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-32 shrink-0">
                        <span className="text-[10px] text-right w-16" style={{ color: "var(--text-dim)" }}>
                          {corr.confidence}% CONF
                        </span>
                        <div className="h-1.5 flex-1 bg-black/50 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-500 to-magenta-500 rounded-full"
                            style={{ width: `${corr.confidence}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Overall Accuracy */}
            <div className="glass p-5 rounded-xl flex flex-col gap-3" style={{ border: "1px solid var(--border)" }}>
              <div className="flex justify-between items-end">
                <div className="text-xs uppercase tracking-widest" style={{ color: "var(--text-dim)" }}>Overall Accuracy</div>
                <div className="text-2xl font-bold " style={{ color: "var(--text)" }}>{result.overallAccuracy}%</div>
              </div>
              <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full transition-all duration-1000"
                  style={{ width: `${result.overallAccuracy}%` }}
                />
              </div>
            </div>

            {/* 7. Structured Study Notes */}
            {localNotes ? (
              <div className="glass p-5 rounded-xl flex flex-col gap-5 animate-slide-up mt-4" style={{ border: "1px solid rgba(0,255,100,0.3)" }}>
                <div className="flex justify-between items-center pb-2 border-b border-white/10">
                  <div className="text-sm uppercase tracking-widest text-green-400 font-bold">Structured Study Notes</div>
                </div>
                
                <h3 className="text-xl font-bold text-white">{localNotes.title}</h3>
                
                <div className="space-y-4">
                  {localNotes.headings.map((heading, idx) => (
                    <div key={idx} className="bg-black/20 p-4 rounded-lg">
                      <h4 className="text-md font-semibold text-cyan-300 mb-2">{heading.heading}</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {heading.points.map((pt, i) => (
                          <li key={i} className="text-sm text-gray-200">{pt}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {localNotes.keyTerms.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-gray-400 mb-2">Key Terms</h4>
                    <div className="grid gap-2">
                      {localNotes.keyTerms.map((term, idx) => (
                        <div key={idx} className="bg-white/5 p-3 rounded-lg flex flex-col">
                          <span className="text-sm font-bold text-magenta">{term.term}</span>
                          <span className="text-sm text-gray-400">{term.meaning}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="mt-2 p-4 bg-gradient-to-r from-black/20 to-transparent border-l-2 border-green-400">
                  <span className="text-xs uppercase tracking-widest text-gray-500 block mb-1">Summary</span>
                  <p className="text-sm text-gray-300 italic">{localNotes.summary}</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center mt-4">
                {notesError && <p className="text-red-400 text-sm mb-3">⚠ {notesError}</p>}
                <button
                  onClick={generateNotes}
                  disabled={isGeneratingNotes || !result.correctedText}
                  className="px-6 py-3 rounded-lg font-bold text-sm tracking-widest uppercase transition-all flex items-center gap-2"
                  style={{
                    background: isGeneratingNotes ? "var(--border)" : "linear-gradient(135deg, rgba(0,255,100,0.2), rgba(0,255,100,0.1))",
                    border: `1px solid ${isGeneratingNotes ? "transparent" : "rgba(0,255,100,0.4)"}`,
                    color: isGeneratingNotes ? "var(--text-dim)" : "rgb(100,255,150)",
                    opacity: (!result.correctedText || isGeneratingNotes) ? 0.6 : 1,
                    cursor: (!result.correctedText || isGeneratingNotes) ? "not-allowed" : "pointer"
                  }}
                >
                  {isGeneratingNotes ? "Generating..." : "Generate Exam-Ready Notes"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        className="glass flex items-center justify-end px-4 py-3 gap-2 shrink-0"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg px-4 py-2 text-xs font-medium transition-all"
          style={{
            background: "transparent",
            border: "1px solid var(--border)",
            color: "var(--text-dim)",
          }}
        >
          Copy Text
        </button>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg px-4 py-2 text-xs font-semibold transition-all glow-cyan"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,240,255,0.2), rgba(0,240,255,0.1))",
            border: "1px solid rgba(0,240,255,0.4)",
            color: "var(--cyan)",
          }}
        >
          Export JSON
        </button>
      </div>
    </div>
  );
}
