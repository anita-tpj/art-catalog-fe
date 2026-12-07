"use client";

import { useEffect, useRef, useState } from "react";

export function useDebouncedUrlSearch(
  urlSearch: string,
  changeSearch: (value: string) => void,
  delay = 400,
) {
  const [search, setSearch] = useState(urlSearch);

  const changeSearchRef = useRef(changeSearch);
  const pendingSearchRef = useRef<string | null>(null);

  useEffect(() => {
    changeSearchRef.current = changeSearch;
  }, [changeSearch]);

  // Synchronize input when URL changes externally
  useEffect(() => {
    pendingSearchRef.current = null;
    setSearch(urlSearch);
  }, [urlSearch]);

  // Debounce only user-initiated changes
  useEffect(() => {
    if (pendingSearchRef.current === null) return;

    const value = search.trim();

    if (value === urlSearch) {
      pendingSearchRef.current = null;
      return;
    }

    const timeout = setTimeout(() => {
      pendingSearchRef.current = null;
      changeSearchRef.current(value);
    }, delay);

    return () => clearTimeout(timeout);
  }, [search, urlSearch, delay]);

  const updateSearch = (value: string) => {
    pendingSearchRef.current = value;
    setSearch(value);
  };

  return {
    search,
    setSearch: updateSearch,
  };
}