import { useQuery } from '@tanstack/react-query';

/**
 * Thin wrapper around TanStack Query for read operations.
 * Pass a queryKey array and an async queryFn.
 *
 * Example:
 *   const { data, isLoading, error } = useFetch(['students'], studentService.getAll);
 */
export function useFetch(queryKey, queryFn, options = {}) {
  return useQuery({
    queryKey,
    queryFn,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    ...options,
  });
}

export default useFetch;
