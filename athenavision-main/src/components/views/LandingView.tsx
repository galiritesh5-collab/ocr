"use client";

import React, { useRef, useState } from "react";

interface LandingViewProps {
  onAnalyze: (file: File) => void;
}

export function LandingView({ onAnalyze }: LandingViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyzeClick = () => {
    if (selectedFile) {
      onAnalyze(selectedFile);
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6 bg-[var(--void)] bg-grid">
      <div className="animate-fade-in flex flex-col items-center w-full max-w-2xl text-center">
        
        {/* Badge */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border)] bg-[#ffffff0a] mb-8">
          <span className="text-[#06b6d4] text-sm">✨</span>
          <span className="text-xs uppercase tracking-widest text-[#94a3b8] font-medium">
            AI-POWERED ANALYSIS
          </span>
        </div>

        {/* Headings */}
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-4 flex flex-wrap justify-center gap-x-3">
          <span className="text-gradient-primary">AI Document</span>
          <span className="text-[var(--text)]">Intelligence System</span>
        </h1>
        <p className="text-lg md:text-xl text-[var(--text-dim)] mb-12">
          Analyze. Improve. Learn.
        </p>

        {/* Upload Box */}
        <div 
          onClick={handleClick}
          className="w-full relative p-12 rounded-2xl border-2 border-dashed border-[#262738] bg-[#12131a]/80 backdrop-blur-sm cursor-pointer hover:border-[#a855f7]/50 hover:bg-[#181922] transition-all duration-300 flex flex-col items-center"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileChange}
            accept="image/*,.pdf,text/plain" 
          />
          
          <div className="w-16 h-16 rounded-full bg-[#1e1e2e] border border-[#2d2d3d] flex items-center justify-center mb-6 shadow-lg shadow-black/20">
            <span className="text-2xl text-[#a855f7]">{selectedFile ? "✓" : "↑"}</span>
          </div>
          
          <h3 className="text-lg font-medium text-[var(--text)] mb-2">
            {selectedFile ? selectedFile.name : "Drag & drop your document here"}
          </h3>
          <p className="text-sm text-[var(--text-dim)] mb-8">
            Supports images, PDFs, and text files
          </p>

          <button className="bg-gradient-primary bg-gradient-hover text-white font-medium py-3 px-8 rounded-xl shadow-lg glow-btn transition-all">
            {selectedFile ? "Change File" : "Upload File"}
          </button>
        </div>

        <button 
          onClick={handleAnalyzeClick}
          disabled={!selectedFile}
          className={`mt-8 bg-gradient-primary text-white font-medium py-4 px-10 rounded-xl shadow-lg transition-all flex items-center gap-2 text-lg ${!selectedFile ? 'opacity-50 cursor-not-allowed' : 'bg-gradient-hover glow-btn'}`}
        >
          <span>✨</span> Analyze Document
        </button>
      </div>
    </div>
  );
}
