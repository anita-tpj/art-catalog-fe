
"use client";

import { Button, SearchInput } from "@/components/ui";
import clsx from "clsx";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { InboxStatus, InquiryStats } from "../types";

type Props = {
  status: InboxStatus;
  onStatusChange: (s: InboxStatus) => void;

  search: string;
  onSearchChange: (v: string) => void;
  onClearSearch: () => void;

  stats?: InquiryStats;
  sortControl?: ReactNode;
};

const TABS: { value: InboxStatus; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "NEW", label: "New" },
  { value: "READ", label: "Read" },
  { value: "ARCHIVED", label: "Archived" },
];

function getCount(stats: InquiryStats | undefined, v: InboxStatus) {
  if (!stats) return undefined;
  if (v === "ALL") return stats.allCount;
  if (v === "NEW") return stats.newCount;
  if (v === "READ") return stats.readCount;
  if (v === "ARCHIVED") return stats.archivedCount;
  return undefined;
}

export function InquiriesToolbar({
  status,
  onStatusChange,
  search,
  onSearchChange,
  onClearSearch,
  stats,
  sortControl,
}: Props) {
  const { t } = useTranslation();

  return (
    <section className="mt-4 space-y-4">
      {/* Search */}
      <div className="w-full md:max-w-sm">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder={t("Search inquiries...")}
        />
      </div>

      {search.trim() && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {t("Search:")} {search.trim()}
          </span>

          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {t("Clear")}
          </button>
        </div>
      )}

      {/* Status pills + Sort */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => {
            const active = status === tab.value;
            const count = getCount(stats, tab.value);

            return (
              <Button
                key={tab.value}
                type="button"
                variant={active ? "primary" : "outline"}
                size="sm"
                onClick={() => onStatusChange(tab.value)}
                className={clsx(
                  "flex items-center gap-1 rounded-full",
                  !active && "text-muted-foreground",
                )}
              >
                {t(tab.label)}

                {typeof count === "number" && (
                  <span
                    className={clsx(
                      "text-xs font-semibold",
                      tab.value !== "NEW" && "hidden md:inline-flex",
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-foreground",
                    )}
                  >
                    ({count})
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        {sortControl && (
          <div className="w-full shrink-0 md:w-80">
            {sortControl}
          </div>
        )}
      </div>
    </section>
  );
}
