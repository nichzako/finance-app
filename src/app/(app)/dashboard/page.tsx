import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/actions/transactions";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { PeriodFilterTabs } from "@/components/shared/PeriodFilter";
import { Wallet, TrendingUp, TrendingDown, CreditCard } from "lucide-react";
import type { PeriodFilter } from "@/types";

interface DashboardPageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const period = (["week", "month", "year"].includes(params.period ?? "")
    ? params.period
    : "month") as PeriodFilter;

  const [session, stats] = await Promise.all([auth(), getDashboardStats(period)]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";

  const periodLabel = { week: "สัปดาห์นี้", month: "เดือนนี้", year: "ปีนี้" }[period];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {greeting}, {session?.user?.name ?? "คุณ"} 👋
          </h1>
          <p className="text-slate-400 mt-1">ภาพรวมการเงินของคุณ — {periodLabel}</p>
        </div>
        <Suspense>
          <PeriodFilterTabs current={period} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard title="ยอดคงเหลือ" amount={stats.totalBalance} icon={Wallet} variant="balance" />
        <StatsCard title="รายรับรวม" amount={stats.totalIncome} icon={TrendingUp} variant="income" />
        <StatsCard title="รายจ่ายรวม" amount={stats.totalExpense} icon={TrendingDown} variant="expense" />
        <StatsCard title="หนี้สินรวม (คงค้าง)" amount={stats.totalDebt} icon={CreditCard} variant="debt" />
      </div>

      <RecentTransactions transactions={stats.recentTransactions} />
    </div>
  );
}
