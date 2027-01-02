import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../common/EmptyState';
import { Pagination } from './Pagination';

/**
 * Reusable DataTable with built-in search, filter slot, loading/error/empty states, and pagination.
 */
export function DataTable({
  columns,
  data,
  loading,
  error,
  onRetry,
  searchPlaceholder = 'Search records…',
  searchKeys = [],
  filtersSlot,
  pageSize = 6,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || searchKeys.length === 0) return data;
    return data.filter((row) =>
      searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(q)),
    );
  }, [data, query, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSearch = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };

  return (
    <div className="hm-card overflow-hidden">
      {(searchKeys.length > 0 || filtersSlot) && (
        <div className="flex flex-col gap-3 border-b border-[#e7e0cf] bg-[#FFFCF4] p-4 sm:flex-row sm:items-center sm:justify-between">
          {searchKeys.length > 0 && (
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8c998f]" />
              <input
                value={query}
                onChange={handleSearch}
                placeholder={searchPlaceholder}
                className="hm-input pl-9 py-2 text-xs"
              />
            </div>
          )}
          {filtersSlot && <div className="flex flex-wrap items-center gap-2">{filtersSlot}</div>}
        </div>
      )}

      {error && (
        <div className="p-4">
          <ErrorBanner message={error} onRetry={onRetry} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            actionLabel={emptyActionLabel}
            onAction={onEmptyAction}
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-[#e7e0cf] bg-[#FFF8E8]/70 text-[11px] uppercase tracking-wider text-[#5c6b60]">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className={`px-4 py-3 font-semibold ${col.headerClass || ''}`}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe9d9]">
                {pageRows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#FFF8E8]/45">
                    {columns.map((col) => (
                      <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className || ''}`}>
                        {col.render ? col.render(row) : row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
