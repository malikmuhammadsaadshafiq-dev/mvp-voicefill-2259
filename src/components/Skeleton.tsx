"use client";

import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-[var(--bg-hover)]",
        className
      )}
    />
  );
}

export function FormCardSkeleton() {
  return (
    <div className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-raised)]">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="w-32 h-4" />
            <Skeleton className="w-20 h-3" />
          </div>
        </div>
      </div>
      <Skeleton className="w-full h-1.5 mt-4" />
    </div>
  );
}