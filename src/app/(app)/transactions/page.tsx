import { Suspense } from "react";
import { getTransactions, getCategories } from "@/actions/transactions";
import { TransactionDialog } from "@/components/transactions/TransactionDialog";
import { DeleteTransactionButton } from "@/components/transactions/DeleteTransactionButton";
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Pencil } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { toBuddhistYear, THAI_MONTHS } from "@/types";
import type { MonthYearFilter } from "@/types";

interface TransactionsPageProps {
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

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const params = await searchParams;
  const filter = parseFilter(params);

  const [transactions, categories] = await Promise.all([
    getTransactions(filter),
    getCategories(),
  ]);

  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">รายการธุรกรรม</h1>
          <p className="text-slate-400 mt-1">
            {transactions.length} รายการ —{" "}
            <span className="text-emerald-400 font-medium">
              {THAI_MONTHS[filter.month]} {filter.year}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Suspense>
            <MonthYearPicker month={filter.month} year={filter.year} />
          </Suspense>
          <TransactionDialog
            categories={categories}
            trigger={
              <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold">
                <Plus className="w-4 h-4 mr-2" />
                เพิ่มรายการ
              </Button>
            }
          />
        </div>
      </div>

      {/* Summary Cards */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900 border border-emerald-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">รายรับ</p>
            <p className="text-lg font-bold text-emerald-400">
              +฿{totalIncome.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-red-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">รายจ่าย</p>
            <p className="text-lg font-bold text-red-400">
              -฿{totalExpense.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-blue-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">สุทธิ</p>
            <p className={`text-lg font-bold ${totalIncome - totalExpense >= 0 ? "text-blue-400" : "text-red-400"}`}>
              ฿{(totalIncome - totalExpense).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      )}

      {/* Transaction List */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-base">รายการทั้งหมด</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-lg mb-1">ไม่มีรายการใน</p>
              <p className="text-emerald-400 font-medium mb-4">
                {THAI_MONTHS[filter.month]} {filter.year}
              </p>
              <TransactionDialog
                categories={categories}
                trigger={
                  <Button className="bg-emerald-600 hover:bg-emerald-500 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มรายการ
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="space-y-1">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{tx.category.icon ?? "💰"}</span>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {tx.description ?? tx.category.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500">
                          {format(new Date(tx.date), "d MMM", { locale: th })}{" "}
                          {toBuddhistYear(new Date(tx.date).getFullYear())}
                        </span>
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500">{tx.category.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge
                      variant="outline"
                      className={
                        tx.type === "INCOME"
                          ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                          : "border-red-500/30 text-red-400 bg-red-500/10"
                      }
                    >
                      {tx.type === "INCOME" ? "รายรับ" : "รายจ่าย"}
                    </Badge>
                    <span className={`font-bold text-sm min-w-[100px] text-right ${
                      tx.type === "INCOME" ? "text-emerald-400" : "text-red-400"
                    }`}>
                      {tx.type === "INCOME" ? "+" : "-"}฿{tx.amount.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <TransactionDialog
                        categories={categories}
                        transaction={tx}
                        trigger={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-white hover:bg-slate-700 h-8 w-8"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        }
                      />
                      <DeleteTransactionButton id={tx.id} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
