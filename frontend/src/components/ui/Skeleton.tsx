import type { ReactNode } from 'react';

/** A pulsing placeholder block. */
function Block({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`}
    />
  );
}

/** Card skeleton for dashboard. */
export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
      <Block className="h-5 w-3/4 mb-3" />
      <Block className="h-3 w-1/2 mb-2" />
      <Block className="h-3 w-1/3" />
    </div>
  );
}

/** Full page skeleton. */
export function PageSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4">
      <Block className="h-8 w-48 mb-6" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
          <Block className="h-5 w-1/3 mb-3" />
          <Block className="h-4 w-full mb-2" />
          <Block className="h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}

/** Editor skeleton while loading a resume. */
export function EditorSkeleton() {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
        <Block className="h-4 w-20 mb-3" />
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              <Block className="h-3 w-10 mb-1.5" />
              <Block className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
          <Block className="h-5 w-24 mb-3" />
          <Block className="h-20 w-full" />
        </div>
      ))}
    </div>
  );
}

/** Inline loading indicator. */
export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg
      className="animate-spin text-blue-600"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.3" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
