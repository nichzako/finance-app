"use client";

import { useState } from "react";
import { logoutAction } from "@/actions/auth";
import { Wallet, LogOut, User, ChevronDown } from "lucide-react";

interface MobileHeaderProps {
  userName?: string | null;
}

export function MobileHeader({ userName }: MobileHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="md:hidden sticky top-0 z-40 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800 safe-top">
      <div className="flex items-center justify-between px-4 h-14 safe-x">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/20 rounded-lg">
            <Wallet className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="font-bold text-white text-base">FinanceApp</span>
        </div>

        {/* User menu */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-slate-800 transition-colors min-h-[48px] min-w-[48px] touch-manipulation"
        >
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-semibold text-xs">
            {userName?.[0]?.toUpperCase() ?? <User className="w-3 h-3" />}
          </div>
          <span className="text-sm text-slate-300 max-w-[80px] truncate">{userName ?? "ผู้ใช้"}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Dropdown */}
      {menuOpen && (
        <div className="absolute right-3 top-14 w-44 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <p className="text-xs text-slate-500">เข้าสู่ระบบด้วย</p>
            <p className="text-sm text-white font-medium truncate">{userName}</p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex items-center gap-2.5 w-full px-4 py-3 text-sm text-red-400 hover:bg-slate-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              ออกจากระบบ
            </button>
          </form>
        </div>
      )}

      {/* Backdrop */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </header>
  );
}
