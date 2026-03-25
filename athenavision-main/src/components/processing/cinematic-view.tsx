"use client";

import type { Stage } from "@/lib/types";

interface CinematicViewProps {
  imageUrl?: string;
  streamText: string;
  currentStatus: Stage;
}

const statusLabels: Record<Stage, string> = {
  processing: "AI processing in progress...",
  complete: "Complete",
  error: "Error occurred",
};

export function CinematicView({
  imageUrl,
  streamText,
  currentStatus,
}: CinematicViewProps) {
  const isActive = currentStatus === "processing";

  return (
    <div
      className="bg-grid flex flex-1 flex-col items-center justify-center gap-8 px-4 py-8 md:px-6"
      style={{ background: "var(--void)" }}
    >
      <div className="flex w-full max-w-4xl flex-col items-center gap-6">
        {imageUrl && (
          <div className="animate-fade-in relative">
            <div
              className="border-gradient glass scanlines hud-corner relative overflow-hidden rounded-xl"
              style={{
                boxShadow: isActive
                  ? "0 0 40px rgba(0,240,255,0.18), 0 0 80px rgba(0,240,255,0.06)"
                  : "0 0 20px rgba(0,240,255,0.08)",
                transition: "box-shadow 0.5s",
              }}
            >
              <img
                src={imageUrl}
                alt="Uploaded document"
                className="relative z-10 block max-h-56 max-w-xs object-contain md:max-h-72 md:max-w-sm"
              />
            </div>
          </div>
        )}

        <div className="animate-fade-in delay-100 flex items-center gap-2">
          {isActive && (
            <span
              className="animate-pulse-glow inline-block h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--cyan)" }}
            />
          )}
          <p
            className="glow-text-cyan text-xs uppercase tracking-widest"
            style={{
              fontFamily: "var(--font-plex-mono)",
              color: "var(--cyan)",
            }}
          >
            {statusLabels[currentStatus] || "Processing"}
            {isActive && <span className="animate-type-cursor ml-0.5">_</span>}
          </p>
        </div>
      </div>

      {streamText && (
        <div className="animate-fade-in delay-300 flex w-full max-w-4xl flex-col gap-4">
          <div
            className="glass border-gradient flex-1 rounded-xl p-4 animate-fade-in-left"
            style={{ borderLeft: "2px solid rgba(0,240,255,0.3)" }}
          >
            <div className="mb-3 flex items-center gap-2">
              <span
                className="animate-pulse-glow inline-block h-2 w-2 rounded-full"
                style={{ background: "var(--cyan)" }}
              />
              <span
                className="text-xs uppercase tracking-widest"
                style={{
                  fontFamily: "var(--font-plex-mono)",
                  color: "var(--cyan)",
                  opacity: 0.8,
                }}
              >
                AI Output
              </span>
            </div>
            <pre
              className="whitespace-pre-wrap break-words text-xs leading-relaxed"
              style={{
                fontFamily: "var(--font-plex-mono)",
                color: "rgba(0,240,255,0.75)",
                direction: "ltr",
              }}
            >
              {streamText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
