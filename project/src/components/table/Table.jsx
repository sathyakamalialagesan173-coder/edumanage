import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import Loader from '@/components/common/Loader';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';

/**
 * Reusable data table.
 *
 * columns: [{ key, header, render?(row), className?, align? }]
 * data: array of row objects
 *
 * Pagination is controlled by the parent via props (page, totalPages,
 * onPageChange). Pass `pagination={null}` to hide the footer.
 */
export default function Table({
  columns = [],
  data = [],
  loading = false,
  error = null,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  pagination = null, // { page, totalPages, totalItems, onPageChange }
  onRowClick,
}) {
  const showEmpty = !loading && !error && data.length === 0;

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-secondary-200 bg-secondary-50/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={[
                    'px-4 py-3.5 text-xs font-semibold uppercase tracking-wide text-secondary-500',
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                    col.className || '',
                  ].join(' ')}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary-100">
            {loading && (
              <tr>
                <td colSpan={columns.length}>
                  <Loader label="Loading records…" />
                </td>
              </tr>
            )}
            {error && !loading && (
              <tr>
                <td colSpan={columns.length}>
                  <ErrorState message={error?.message || 'Failed to load data.'} onRetry={onRetry} />
                </td>
              </tr>
            )}
            {showEmpty && (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
                </td>
              </tr>
            )}
            {!loading && !error && data.length > 0 && data.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={[
                  'transition-colors',
                  onRowClick ? 'cursor-pointer hover:bg-secondary-50' : 'hover:bg-secondary-50/60',
                ].join(' ')}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={[
                      'px-4 py-3.5 text-secondary-700',
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                      col.cellClassName || '',
                    ].join(' ')}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 0 && !loading && !error && data.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-secondary-200 px-4 py-3 sm:flex-row">
          <p className="text-xs text-secondary-500">
            Showing page <span className="font-medium text-secondary-700">{pagination.page}</span> of{' '}
            <span className="font-medium text-secondary-700">{pagination.totalPages}</span>
            {pagination.totalItems != null && (
              <> · <span className="font-medium text-secondary-700">{pagination.totalItems}</span> records</>
            )}
          </p>
          <div className="flex items-center gap-1">
            <PagerBtn label="First" disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(1)}>
              <ChevronsLeft className="h-4 w-4" />
            </PagerBtn>
            <PagerBtn label="Previous" disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </PagerBtn>
            <span className="px-2 text-sm font-medium text-secondary-700">
              {pagination.page} / {pagination.totalPages}
            </span>
            <PagerBtn label="Next" disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </PagerBtn>
            <PagerBtn label="Last" disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange(pagination.totalPages)}>
              <ChevronsRight className="h-4 w-4" />
            </PagerBtn>
          </div>
        </div>
      )}
    </div>
  );
}

function PagerBtn({ children, label, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded-md p-1.5 text-secondary-600 transition hover:bg-secondary-100 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}
