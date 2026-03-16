"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { THAI_MONTHS, toBuddhistYear } from "@/types";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MonthYearPickerProps {
  month: number; // 1-12
  year: number;  // พ.ศ.
}

function getYearOptions(currentBEYear: number): number[] {
  const years: number[] = [];
  for (let y = currentBEYear + 1; y >= currentBEYear - 5; y--) {
    years.push(y);
  }
  return years;
}

export function MonthYearPicker({ month, year }: MonthYearPickerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isChanging, setIsChanging] = useState(false);

  const nowBE = toBuddhistYear(new Date().getFullYear());
  const yearOptions = getYearOptions(nowBE);

  function navigate(newMonth: number, newYear: number) {
    setIsChanging(true);
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", String(newMonth));
    params.set("year", String(newYear));
    router.push(`${pathname}?${params.toString()}`);
    setTimeout(() => setIsChanging(false), 300);
  }

  function prevMonth() {
    month === 1 ? navigate(12, year - 1) : navigate(month - 1, year);
  }

  function nextMonth() {
    month === 12 ? navigate(1, year + 1) : navigate(month + 1, year);
  }

  const isCurrentMonth =
    month === new Date().getMonth() + 1 &&
    year === toBuddhistYear(new Date().getFullYear());

  return (
    <div className="flex items-center gap-1.5">
      {/* ปุ่มเดือนก่อนหน้า */}
      <button
        onClick={prevMonth}
        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 active:bg-slate-600 transition-colors touch-manipulation"
        aria-label="เดือนก่อนหน้า"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Picker */}
      <div className={cn(
        "flex items-center gap-1.5 bg-slate-800/60 border border-slate-700 rounded-lg px-2.5 py-1.5 transition-opacity",
        isChanging && "opacity-50"
      )}>
        <CalendarDays className="w-3.5 h-3.5 text-emerald-400 shrink-0" />

        {/* เลือกเดือน */}
        <Select
          value={String(month)}
          onValueChange={(v) => navigate(Number(v ?? month), year)}
        >
          <SelectTrigger className="border-0 bg-transparent text-white text-sm h-auto p-0 w-20 sm:w-28 focus-visible:ring-0 shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700 z-[100]">
            {Object.entries(THAI_MONTHS).map(([m, label]) => (
              <SelectItem key={m} value={m} className="text-white text-sm">
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="text-slate-600 text-sm">•</span>

        {/* เลือกปี พ.ศ. */}
        <Select
          value={String(year)}
          onValueChange={(v) => navigate(month, Number(v ?? year))}
        >
          <SelectTrigger className="border-0 bg-transparent text-white text-sm h-auto p-0 w-14 focus-visible:ring-0 shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700 z-[100]">
            {yearOptions.map((y) => (
              <SelectItem key={y} value={String(y)} className="text-white text-sm">
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ปุ่มเดือนถัดไป */}
      <button
        onClick={nextMonth}
        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 active:bg-slate-600 transition-colors touch-manipulation"
        aria-label="เดือนถัดไป"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* ปุ่มกลับเดือนปัจจุบัน */}
      {!isCurrentMonth && (
        <button
          onClick={() => navigate(new Date().getMonth() + 1, nowBE)}
          className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors px-2 py-1.5 rounded-md hover:bg-emerald-500/10 active:bg-emerald-500/20 touch-manipulation whitespace-nowrap"
        >
          เดือนนี้
        </button>
      )}
    </div>
  );
}
