import { useMemo, useState } from 'react';

/**
 * Client-side pagination hook.
 *
 * Usage:
 *   const { page, pageSize, totalPages, paginated, setPage, setPageSize } =
 *     usePagination(data, { pageSize: 10 });
 */
export function usePagination(data = [], options = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(options.pageSize || 10);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  const paginated = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page, pageSize, totalPages]);

  // Reset to page 1 if data shrinks below current page.
  const safePage = Math.min(page, totalPages);

  return {
    page: safePage,
    pageSize,
    totalPages,
    totalItems: data.length,
    paginated,
    setPage,
    setPageSize,
    nextPage: () => setPage((p) => Math.min(p + 1, totalPages)),
    prevPage: () => setPage((p) => Math.max(p - 1, 1)),
  };
}

export default usePagination;
