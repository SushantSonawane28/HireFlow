import React from 'react';

export function SkeletonCard() {
  return (
    <div className="card animate-pulse p-5">
      <div className="h-3 w-24 rounded bg-slate-200" />
      <div className="mt-3 h-7 w-16 rounded bg-slate-200" />
      <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="card divide-y divide-slate-100 overflow-hidden">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 px-5 py-4">
          <div className="h-4 w-44 rounded bg-slate-200" />
          <div className="h-4 w-28 rounded bg-slate-100" />
          <div className="h-4 w-24 rounded bg-slate-100" />
          <div className="ml-auto h-6 w-20 rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
