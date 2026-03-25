"use client";

import React from "react";
import type { ExtractionResult } from "@/lib/types";
import { TopNavbar } from "../ui/TopNavbar";
import { TextAnalysisTab } from "../tabs/TextAnalysisTab";
import { InputQualityTab } from "../tabs/InputQualityTab";
import { OutputTab } from "../tabs/OutputTab";

interface ResultsDashboardProps {
  fileName: string | null;
  result: ExtractionResult;
  onNewFile: () => void;
}

export function ResultsDashboard({ fileName, result, onNewFile }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = React.useState("text");

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[var(--void)] overflow-hidden">
      <TopNavbar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        fileName={fileName}
        onNewFile={onNewFile}
      />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-[1400px] mx-auto min-h-full pb-10">
          {activeTab === "text" && <TextAnalysisTab result={result} />}
          {activeTab === "input" && <InputQualityTab result={result} />}
          {activeTab === "output" && <OutputTab result={result} />}
        </div>
      </div>
    </div>
  );
}
