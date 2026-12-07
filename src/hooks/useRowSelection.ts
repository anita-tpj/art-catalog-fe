
"use client";

import { useState } from "react";

type RowId = string | number;

type SelectionState<T extends RowId> = {
  scopeKey: string;
  ids: T[];
};

export function useRowSelection<T extends RowId>(
  rowIds: readonly T[],
  scopeKey: string,
) {
  const [selection, setSelection] = useState<SelectionState<T>>({
    scopeKey,
    ids: [],
  });

  if (selection.scopeKey !== scopeKey) {
  setSelection({
    scopeKey,
    ids: [],
  });
}

  const selectedIds =
    selection.scopeKey === scopeKey
      ? selection.ids.filter((id) => rowIds.includes(id))
      : [];

  const selectedCount = selectedIds.length;

  const hasSelection = selectedCount > 0;

  const isAllSelected =
    rowIds.length > 0 && selectedCount === rowIds.length;

  const isIndeterminate = hasSelection && !isAllSelected;

  const isSelected = (id: T) => selectedIds.includes(id);

  const toggleRow = (id: T) => {
    if (!rowIds.includes(id)) return;

    setSelection((previous) => {
      const current =
        previous.scopeKey === scopeKey
          ? previous.ids.filter((id) => rowIds.includes(id))
          : [];

      return {
        scopeKey,
        ids: current.includes(id)
          ? current.filter((selectedId) => selectedId !== id)
          : [...current, id],
      };
    });
  };

  const selectAll = () => {
    setSelection({
      scopeKey,
      ids: [...new Set(rowIds)],
    });
  };

  const clearSelection = () => {
    setSelection({
      scopeKey,
      ids: [],
    });
  };

  const toggleAll = () => {
    if (isAllSelected) {
      clearSelection();
    } else {
      selectAll();
    }
  };

  return {
    selectedIds,
    selectedCount,
    hasSelection,
    isAllSelected,
    isIndeterminate,
    isSelected,
    toggleRow,
    toggleAll,
    selectAll,
    clearSelection,
  };
}
