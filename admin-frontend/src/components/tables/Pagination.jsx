import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e0cf] bg-[#FFFCF4] px-4 py-3 text-xs text-[#5c6b60]">
      <span>
        Showing <strong className="text-[#26332A]">{start}–{end}</strong> of{' '}
        <strong className="text-[#26332A]">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#ddd4be] bg-white px-2.5 py-1 font-semibold text-[#155B35] hover:bg-[#FFF8E8] disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <span className="px-2 font-semibold text-[#26332A]">
          {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#ddd4be] bg-white px-2.5 py-1 font-semibold text-[#155B35] hover:bg-[#FFF8E8] disabled:opacity-40"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
