import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { getDashboardStats } from "@/actions/transactions";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";
import { Wallet, TrendingUp, TrendingDown, CreditCard } from "lucide-react";
import { toBuddhistYear, THAI_MONTHS } from "@/types";
import type { MonthYearFilter } from "@/types";

interface DashboardPageProps {
  searchParams: Promise<{ month?: string; year?: string }>;
}

function parseFilter(params: { month?: string; year?: string }): MonthYearFilter {
  const now = new Date();
  const month = Number(params.month);
  const year = Number(params.year);
  return {
    month: month >= 1 && month <= 12 ? month : now.getMonth() + 1,
    year: year > 2400 ? year : toBuddhistYear(now.getFullYear()),
  };
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const filter = parseFilter(params);

  const [session, stats] = await Promise.all([
    auth(),
    getDashboardStats(filter),
  ]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "สวัสดีตอนเช้า" : hour < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">
            {greeting}, {session?.user?.name ?? "คุณ"} 👋
          </h1>
          <p className="text-slate-400 mt-1">
            ภาพรวมการเงิน —{" "}
            <span className="text-emerald-400 font-medium">
              {THAI_MONTHS[filter.month]} {filter.year}
            </span>
          </p>
        </div>
        <Suspense>
          <MonthYearPicker month={filter.month} year={filter.year} />
        </Suspense>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="ยอดคงเหลือ"
          amount={stats.totalBalance}
          icon={Wallet}
          variant="balance"
          subtitle={`${THAI_MONTHS[filter.month]} ${filter.year}`}
        />
        <StatsCard
          title="รายรับรวม"
          amount={stats.totalIncome}
          icon={TrendingUp}
          variant="income"
          subtitle={`${THAI_MONTHS[filter.month]} ${filter.year}`}
        />
        <StatsCard
          title="รายจ่ายรวม"
          amount={stats.totalExpense}
          icon={TrendingDown}
          variant="expense"
          subtitle={`${THAI_MONTHS[filter.month]} ${filter.year}`}
        />
        <StatsCard
          title="หนี้สินคงค้างรวม"
          amount={stats.totalDebt}
          icon={CreditCard}
          variant="debt"
          subtitle="ยอดปัจจุบัน"
        />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions transactions={stats.recentTransactions} />
    </div>
  );
}
