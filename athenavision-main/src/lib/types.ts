// src/lib/types.ts

// --- Processing Event Types ---

export type Stage =
  | "processing"
  | "complete"
  | "error";

// --- Extraction Result ---

export interface Correction {
  original: string;
  correct: string;
  confidence: number;
}

export interface ExtractionResult {
  imageQuality?: { rating: string; reason: string };
  originalText?: string;
  correctedText?: string;
  corrections?: Correction[];
  overallAccuracy?: number;
  text: string;
  parseError?: boolean;
}

// --- App State ---

export type AppState =
  | { stage: "upload" }
  | {
      stage: "processing";
      imageUrl?: string;
      file?: File;
      streamText: string;
      currentStatus: Stage;
    }
  | {
      stage: "results";
      imageUrl?: string;
      fileName?: string;
      fileSize?: number;
      result: ExtractionResult;
    }
  | {
      stage: "error";
      message: string;
      imageUrl?: string;
    };

export type AppAction =
  | { type: "START_PROCESSING"; file?: File; imageUrl?: string }
  | { type: "STREAM_TOKEN"; token: string }
  | { type: "RESULT"; result: ExtractionResult }
  | { type: "ERROR"; message: string }
  | { type: "RESET" };

// --- Image Constraints ---

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"];
