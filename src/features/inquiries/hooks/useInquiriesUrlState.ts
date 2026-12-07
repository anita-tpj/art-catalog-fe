"use client";

import { useAdminListQueryParams } from "@/hooks/useAdminListQueryParams";
import { useDebouncedUrlSearch } from "@/hooks/useDebouncedUrlSearch";
import { InboxStatus, InquiryListSort, InquiryStatus } from "../types";

const INQUIRY_SORT_OPTIONS: readonly InquiryListSort[] = ["newest", "oldest"];

function isInquiryStatus(value: string | null): value is InquiryStatus {
  return value === "NEW" || value === "READ" || value === "ARCHIVED";
}

export function useInquiriesUrlState() {
  const {
    page,
    pageSize,
    search: urlSearch,
    sort,
    searchParams,
    updateParams,
    changePage,
    changePageSize,
    changeSearch,
    changeSort,
  } = useAdminListQueryParams<InquiryListSort>(
    "newest",
    20,
    INQUIRY_SORT_OPTIONS,
  );

  const { search, setSearch } = useDebouncedUrlSearch(urlSearch, changeSearch);

  const rawStatus = searchParams.get("status");

  const apiStatus: InquiryStatus | undefined = isInquiryStatus(rawStatus)
    ? rawStatus
    : undefined;

  const status: InboxStatus = apiStatus ?? "ALL";

  const onStatusChange = (value: InboxStatus) => {
    updateParams({
      status: value === "ALL" ? null : value,
      page: 1,
    });
  };

  const onClearSearch = () => {
    setSearch("");
    changeSearch("");
  };

  const onClearFilters = () => {
    updateParams({
      search: null,
      status: null,
      sort: null,
      page: 1,
    });
    setSearch("");
  };

  return {
    search,
    setSearch,
    debouncedSearch: urlSearch,

    status,
    apiStatus,
    sort,

    page,
    pageSize,

    onStatusChange,
    onClearSearch,
    onClearFilters,
    onPageChange: changePage,
    onPageSizeChange: changePageSize,
    onSortChange: changeSort,
  };
}
