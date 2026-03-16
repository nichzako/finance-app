import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import type { TransactionWithCategory } from "@/types";

interface RecentTransactionsProps {
  transactions: TransactionWithCategory[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-white">รายการล่าสุด</CardTitle>
        <Link
          href="/transactions"
          className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
        >
          ดูทั้งหมด <ArrowRight className="w-4 h-4" />
        </Link>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <p>ยังไม่มีรายการ</p>
            <Link href="/transactions" className="text-emerald-400 hover:text-emerald-300 text-sm mt-2 inline-block">
              เพิ่มรายการแรก
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{tx.category.icon ?? "💰"}</span>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {tx.description ?? tx.category.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(tx.date), "d MMM yyyy", { locale: th })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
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
                  <span className={`font-semibold text-sm ${tx.type === "INCOME" ? "text-emerald-400" : "text-red-400"}`}>
                    {tx.type === "INCOME" ? "+" : "-"}฿{tx.amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
