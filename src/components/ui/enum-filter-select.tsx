"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useTranslation } from "react-i18next";

type EnumFilterSelectProps<T extends string> = {
  value?: T;
  onChange: (value?: T) => void;
  enumObject: Record<string, T>;
  labels: Record<T, string>;
  allLabel: string;
  ariaLabel: string;
};

export function EnumFilterSelect<T extends string>({
  value,
  onChange,
  enumObject,
  labels,
  allLabel,
  ariaLabel,
}: EnumFilterSelectProps<T>) {
  const { t } = useTranslation();

  return (
    <Select
      value={value ?? "all"}
      onValueChange={(selected) =>
        onChange(selected === "all" ? undefined : (selected as T))
      }
    >
      <SelectTrigger aria-label={t(ariaLabel)}>
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        <SelectItem value="all">{t(allLabel)}</SelectItem>

        {Object.values(enumObject).map((option) => (
          <SelectItem key={option} value={option}>
            {t(labels[option])}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}