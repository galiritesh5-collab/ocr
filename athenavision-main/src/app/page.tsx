"use client";

import { useCallback, useReducer } from "react";
import type { AppAction, AppState } from "@/lib/types";

import { LandingView } from "@/components/views/LandingView";
import { ProcessingView } from "@/components/views/ProcessingView";
import { ResultsDashboard } from "@/components/views/ResultsDashboard";

declare const puter: any;

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "START_PROCESSING":
      return {
        stage: "processing",
        file: action.file,
        imageUrl: action.imageUrl,
        streamText: "",
        currentStatus: "processing",
      };
    case "STREAM_TOKEN":
      if (state.stage !== "processing") return state;
      return {
        ...state,
        streamText: state.streamText + action.token,
      };
    case "RESULT":
      if (state.stage !== "processing") return state;
      return {
        stage: "results",
        imageUrl: state.imageUrl,
        fileName: state.file?.name,
        fileSize: state.file?.size,
        result: action.result,
      };
    case "ERROR":
      return {
        stage: "error",
        message: action.message,
        imageUrl: state.stage === "processing" ? state.imageUrl : undefined,
      };
    case "RESET":
      if ("imageUrl" in state && state.imageUrl) {
        URL.revokeObjectURL(state.imageUrl);
      }
      return { stage: "upload" };
    default:
      return state;
  }
}

const initialState: AppState = { stage: "upload" };

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const handleFileSelected = useCallback(async (file: File) => {
    const isImage = file.type.startsWith("image/");
    const imageUrl = isImage ? URL.createObjectURL(file) : undefined;
    dispatch({ type: "START_PROCESSING", file, imageUrl });

    try {
      if (typeof puter === 'undefined') {
        throw new Error("AI processing failed - Puter.js not loaded");
      }

      // STEP 1: OCR and Image Quality Extraction
      const rawPrompt = `Analyze the document carefully.

1. Evaluate IMAGE QUALITY first:
   * Rate: Poor / Fair / Good / Excellent
   * Give a short reason
2. Extract the exact raw text. Do NOT correct any spelling or grammar. Do NOT format it as notes. Return exactly what is written, including mistakes.

Return STRICTLY in this format:
IMAGE_QUALITY: <rating> - <reason>

ORIGINAL_TEXT: 
<raw text>`;

      const rawResponse = await puter.ai.chat(rawPrompt, file);
      const rawOCRResponseContent = typeof rawResponse === 'string' 
        ? rawResponse 
        : rawResponse?.message?.content || rawResponse?.text || rawResponse?.toString() || JSON.stringify(rawResponse);

      const iqMatch = rawOCRResponseContent.match(/IMAGE_QUALITY:\s*(.+?)\s*-\s*(.+)/i);
      const origMatch = rawOCRResponseContent.match(/ORIGINAL_TEXT:\s*([\s\S]*)/i);

      const imageQuality = iqMatch ? { rating: iqMatch[1].trim(), reason: iqMatch[2].trim() } : { rating: "Unknown", reason: "Could not evaluate" };
      
      // STEP 7: PROTECT ORIGINAL TEXT (Freeze raw text)
      const rawExtractedText = (origMatch ? origMatch[1].trim() : rawOCRResponseContent).toString();
      Object.freeze(rawExtractedText); // Ensure it's not modified programmatically

      // STEP 2: SEND COPY TO AI (Use a separate variable)
      const textToCorrect = rawExtractedText;

      const correctPrompt = `Correct the following text.

Return STRICTLY:

CORRECTED_TEXT: <corrected text>

CORRECTIONS_WITH_CONFIDENCE:

Format each correction as:

wrong_word -> corrected_word | confidence %

Example:

quik -> quick | 98
laxy -> lazy | 96

OVERALL_ACCURACY: <number>%

Text:
${textToCorrect}`;

      const correctionResponse = await puter.ai.chat(correctPrompt);
      const correctionResponseContent = typeof correctionResponse === 'string' 
        ? correctionResponse 
        : correctionResponse?.message?.content || correctionResponse?.text || correctionResponse?.toString() || JSON.stringify(correctionResponse);

      let parsedResult: any = { text: rawOCRResponseContent + "\n\n" + correctionResponseContent, parseError: true };
      try {
        const corrTxtMatch = correctionResponseContent.match(/CORRECTED_TEXT:\s*([\s\S]*?)(?=CORRECTIONS_WITH_CONFIDENCE:)/i);
        const corrListMatch = correctionResponseContent.match(/CORRECTIONS_WITH_CONFIDENCE:\s*([\s\S]*?)(?=OVERALL_ACCURACY:)/i);
        const accMatch = correctionResponseContent.match(/OVERALL_ACCURACY:\s*(\d+)/i);

        if (corrTxtMatch && corrListMatch && accMatch) {
          // STEP 3: STORE CORRECTED OUTPUT SEPARATELY
          const correctedTextFinal = corrTxtMatch[1].trim();
          const correctionsLine = corrListMatch[1].trim();
          
          // STEP 6: VALIDATE BEFORE DISPLAY
          console.log("--- DOCUMENT EXTRACTION DEBUG ---");
          console.log("RAW:", rawExtractedText);
          console.log("CORRECTED:", correctedTextFinal);
          console.log("DIFFERENT:", rawExtractedText !== correctedTextFinal);
          console.log("---------------------------------");
          
          // Debug hook for developer console
          (window as any).RAW_TEXT = rawExtractedText;
          (window as any).CORRECTED_TEXT = correctedTextFinal;
          
          // Parse AI-provided corrections
          let corrections = correctionsLine
            .split('\n')
            .map((line: string) => line.trim())
            .filter((line: string) => line.length > 0)
            .map((line: string) => {
              const parts = line.match(/(.+?)\s*->\s*(.+?)\s*\|\s*(\d+)/i);
              if (parts) {
                return {
                  original: parts[1].trim(),
                  correct: parts[2].trim(),
                  confidence: parseInt(parts[3], 10)
                };
              }
              return null;
            })
            .filter(Boolean) as any[];

          // Programmatic Validation: Check if any words differ but aren't in corrections list
          const origWords = rawExtractedText.split(/\s+/);
          const corrWords = correctedTextFinal.split(/\s+/);
          
          const seenOriginals = new Set(corrections.map(c => c.original));
          
          if (origWords.length === corrWords.length) {
            for (let i = 0; i < origWords.length; i++) {
              const ow = origWords[i].replace(/[.,!?;:]/g, '');
              const cw = corrWords[i].replace(/[.,!?;:]/g, '');
              if (ow !== cw && !seenOriginals.has(ow)) {
                corrections.push({
                  original: ow,
                  correct: cw,
                  confidence: 85 // Default confidence for auto-detected diffs
                });
              }
            }
          }

          // Remove duplicates
          const uniqueCorrections = Array.from(new Map(corrections.map(c => [`${c.original}->${c.correct}`, c])).values());

          parsedResult = {
            text: rawOCRResponseContent + "\n\n" + correctionResponseContent,
            imageQuality,
            originalText: rawExtractedText, // STEP 4: RENDER ORIGINAL TEXT
            correctedText: correctedTextFinal, // STEP 5: RENDER CORRECTED TEXT
            corrections: uniqueCorrections,
            overallAccuracy: parseInt(accMatch[1], 10),
            parseError: false
          };
        }
      } catch (e) {
        console.error("Parse error:", e);
      }

      dispatch({ type: "RESULT", result: parsedResult });
    } catch (err) {
      console.error(err);
      dispatch({
        type: "ERROR",
        message: "AI processing failed",
      });
    }
  }, []);

  return (
    <main className="flex min-h-screen flex-col bg-[var(--void)] text-[var(--text)] ">
      {state.stage === "upload" && <LandingView onAnalyze={handleFileSelected} />}
      {state.stage === "processing" && <ProcessingView />}
      {state.stage === "results" && (
        <ResultsDashboard 
          fileName={state.fileName || "document"} 
          result={state.result} 
          onNewFile={() => dispatch({ type: "RESET" })} 
        />
      )}
      {state.stage === "error" && (
        <div className="flex flex-1 flex-col items-center justify-center p-6 bg-[var(--void)] bg-grid">
          <div className="glass-panel p-8 text-center flex flex-col items-center gap-4 max-w-md w-full border border-red-500/30">
            <span className="text-4xl">⚠</span>
            <h2 className="text-xl font-bold text-[var(--text)]">Error</h2>
            <p className="text-[var(--text-dim)]">{state.message}</p>
            <button 
              onClick={() => dispatch({ type: "RESET" })}
              className="mt-4 px-6 py-2 bg-[#1e1e2d] hover:bg-[#2a2a3d] border border-[var(--border)] rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
