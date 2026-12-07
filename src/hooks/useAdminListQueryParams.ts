"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

export function useAdminListQueryParams<TSort extends string>(
  defaultSort: TSort,
  defaultPageSize = 10,
  allowedSorts: readonly TSort[] = [defaultSort],
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const paramsString = searchParams.toString();

  const state = useMemo(() => {
    const params = new URLSearchParams(paramsString);

    const parsePositiveInt = (value: string | null, fallback: number) => {
      const parsed = Number(value);

      return value && Number.isInteger(parsed) && parsed > 0
        ? parsed
        : fallback;
    };

    // Validate sorting against allowed values
    const rawSort = params.get("sort");

    const validSort =
      rawSort && allowedSorts.some((value) => value === rawSort)
        ? (rawSort as TSort)
        : defaultSort;

    return {
      page: parsePositiveInt(params.get("page"), 1),
      pageSize: parsePositiveInt(params.get("pageSize"), defaultPageSize),
      search: params.get("search") ?? "",
      sort: validSort,
    };
  }, [paramsString, defaultPageSize, defaultSort, allowedSorts]);

  const updateParams = useCallback(
    (updates: Record<string, string | number | null | undefined>) => {
      const params = new URLSearchParams(paramsString);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [router, pathname, paramsString],
  );

  const changePage = useCallback(
    (page: number) => updateParams({ page }),
    [updateParams],
  );

  const changePageSize = useCallback(
    (pageSize: number) => updateParams({ pageSize, page: 1 }),
    [updateParams],
  );

  const changeSearch = useCallback(
    (search: string) => updateParams({ search, page: 1 }),
    [updateParams],
  );

  const changeSort = useCallback(
    (sort: TSort) => updateParams({ sort, page: 1 }),
    [updateParams],
  );

  return {
    ...state,
    searchParams,
    updateParams,
    changePage,
    changePageSize,
    changeSearch,
    changeSort,
  };
}
