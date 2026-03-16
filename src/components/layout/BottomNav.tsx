"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard",     label: "ภาพรวม",    icon: LayoutDashboard },
  { href: "/transactions",  label: "รายการ",     icon: ArrowLeftRight },
  { href: "/debts",         label: "หนี้สิน",    icon: CreditCard },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden sticky bottom-0 z-50 bg-slate-900/95 backdrop-blur-sm border-t border-slate-800 safe-bottom safe-x shrink-0">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex flex-col items-center justify-center gap-1 min-h-[48px] min-w-[64px] px-3 py-2 rounded-xl transition-colors touch-manipulation",
                active ? "text-emerald-400" : "text-slate-500 active:text-white"
              )}
            >
              <Icon className={cn("w-5 h-5", active && "drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]")} />
              <span className="text-[10px] font-medium leading-none">{label}</span>
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-emerald-400 rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
