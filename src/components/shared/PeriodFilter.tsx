"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { PeriodFilter } from "@/types";

const OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "week", label: "สัปดาห์นี้" },
  { value: "month", label: "เดือนนี้" },
  { value: "year", label: "ปีนี้" },
];

interface PeriodFilterProps {
  current: PeriodFilter;
}

export function PeriodFilterTabs({ current }: PeriodFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(period: PeriodFilter) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", period);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center bg-slate-800/60 rounded-lg p-1 gap-1">
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => handleChange(value)}
          className={cn(
            "px-4 py-1.5 rounded-md text-sm font-medium transition-colors",
            current === value
              ? "bg-emerald-600 text-white shadow"
              : "text-slate-400 hover:text-white"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
