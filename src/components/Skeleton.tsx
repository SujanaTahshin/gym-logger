import React from 'react';

export function SkeletonCard() {
  return (
    <div className="skeleton h-24 w-full rounded-2xl border border-border bg-bg-secondary p-4 shadow-card">
      <div className="mb-4 h-5 w-1/3 rounded-lg bg-bg-tertiary"></div>
      <div className="flex gap-4">
        <div className="h-4 w-1/4 rounded-md bg-bg-tertiary"></div>
        <div className="h-4 w-1/4 rounded-md bg-bg-tertiary"></div>
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
