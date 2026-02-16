"use client";

import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceButtonProps {
  isListening: boolean;
  isProcessing?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export function VoiceButton({ isListening, isProcessing, onClick, disabled }: VoiceButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isProcessing}
      className={cn(
        "relative flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2",
        isListening
          ? "bg-[var(--color-error)] hover:bg-red-600"
          : "bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-500 hover:to-cyan-500",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {isProcessing ? (
        <Loader2 className="w-5 h-5 text-black animate-spin" />
      ) : isListening ? (
        <MicOff className="w-5 h-5 text-white" />
      ) : (
        <Mic className="w-5 h-5 text-black" />
      )}
      {isListening && (
        <span className="absolute inset-0 rounded-full animate-ping bg-[var(--color-error)] opacity-75" />
      )}
    </button>
  );
}