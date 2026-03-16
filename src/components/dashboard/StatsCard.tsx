import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  amount: number;
  icon: LucideIcon;
  variant: "balance" | "income" | "expense" | "debt";
  subtitle?: string;
}

const variants = {
  balance: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
  income: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
  expense: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
  debt: { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/20" },
};

export function StatsCard({ title, amount, icon: Icon, variant, subtitle }: StatsCardProps) {
  const style = variants[variant];
  const isNegative = amount < 0;

  return (
    <Card className={cn("bg-slate-900 border-slate-800", style.border)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-slate-400">{title}</CardTitle>
        <div className={cn("p-2 rounded-lg", style.bg)}>
          <Icon className={cn("w-4 h-4", style.text)} />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-2xl font-bold", isNegative ? "text-red-400" : style.text)}>
          {isNegative ? "-" : ""}฿{Math.abs(amount).toLocaleString("th-TH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
        <p className="text-xs text-slate-500 mt-1">{subtitle ?? "ช่วงเวลาที่เลือก"}</p>
      </CardContent>
    </Card>
  );
}
