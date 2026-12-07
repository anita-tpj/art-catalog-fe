
"use client";

import { Checkbox } from "@/components/ui";
import clsx from "clsx";
import { ReactNode } from "react";
import { MdClose } from "react-icons/md";
import { useTranslation } from "react-i18next";

type Props = {
  selectedCount: number;
  isAllSelected: boolean;
  isIndeterminate: boolean;
  onToggleAll: () => void;
  onClearSelection: () => void;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
};

export function BulkActionsToolbar({
  selectedCount,
  isAllSelected,
  isIndeterminate,
  onToggleAll,
  onClearSelection,
  disabled = false,
  children,
  className,
}: Props) {
  const { t } = useTranslation();

  const hasSelection = selectedCount > 0;

  return (
    <div
      className={clsx(
        "flex items-start justify-between gap-2",
        className,
      )}
    >
      {/* Selection controls */}
      <div className="flex shrink-0 flex-col items-start gap-1">
        <label
          className={clsx(
            "inline-flex h-9 select-none items-center gap-2",
            "rounded-md border border-zinc-200 px-3",
            "text-sm font-medium transition-colors",
            "dark:border-zinc-700",
            disabled
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800",
          )}
        >
          <Checkbox
            checked={
              isIndeterminate ? "indeterminate" : isAllSelected
            }
            onCheckedChange={onToggleAll}
            disabled={disabled}
            aria-label={t("Select all")}
          />

          <span className="whitespace-nowrap">
            {t("Select all")}
          </span>
        </label>

        {/* Selection count and clear action */}
        {hasSelection && (
          <div className="flex h-5 items-center gap-1 pl-1">
            <span
              className="whitespace-nowrap text-xs text-muted-foreground"
              aria-live="polite"
            >
              {t("{{count}} selected", {
                count: selectedCount,
              })}
            </span>

            <button
              type="button"
              onClick={onClearSelection}
              disabled={disabled}
              title={t("Clear selection")}
              aria-label={t("Clear selection")}
              className={clsx(
                "inline-flex h-6 w-6 items-center justify-center",
                "rounded-sm text-muted-foreground transition-colors",
                "hover:text-zinc-900 dark:hover:text-zinc-100",
                "focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-zinc-400",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              <MdClose size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Bulk actions */}
      {hasSelection && (
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
          {children}
        </div>
      )}
    </div>
  );
}
