import React from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({ title = 'No records found', description = 'Try adjusting your search or add a new entry.', actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#ddd4be] bg-[#FFFCF4] px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF8E8] text-[#155B35] border border-[#e7e0cf]">
        <Inbox className="h-6 w-6" />
      </div>
      <h4 className="mt-3 text-sm font-bold text-[#26332A]">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-[#5c6b60]">{description}</p>
      {actionLabel && onAction && (
        <Button className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function LoadingSpinner({ label = 'Loading data…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-14 text-xs text-[#5c6b60]">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#e7e0cf] border-t-[#155B35]" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
      <span>{message}</span>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
