"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as React from "react";

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className = "", ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={`
      inline-flex h-4 w-4 shrink-0 items-center justify-center
      rounded border border-zinc-300 bg-white
      shadow-sm cursor-pointer
      focus-visible:outline-none focus-visible:ring-2
      focus-visible:ring-zinc-400
      disabled:cursor-not-allowed disabled:opacity-50

      data-[state=checked]:border-zinc-900
      data-[state=checked]:bg-zinc-900
      data-[state=indeterminate]:border-zinc-900
      data-[state=indeterminate]:bg-zinc-900

      dark:border-zinc-600 dark:bg-zinc-900
      dark:data-[state=checked]:border-zinc-100
      dark:data-[state=checked]:bg-zinc-100
      dark:data-[state=indeterminate]:border-zinc-100
      dark:data-[state=indeterminate]:bg-zinc-100

      ${className}
    `}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="group flex items-center justify-center text-white dark:text-zinc-900">
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path
          className="hidden group-data-[state=indeterminate]:block"
          d="M5 12h14"
        />

        <polyline
          className="hidden group-data-[state=checked]:block"
          points="20 6 9 17 4 12"
        />
      </svg>
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));

Checkbox.displayName = CheckboxPrimitive.Root.displayName;
