import { getDebts } from "@/actions/debts";
import { DebtDialog } from "@/components/debts/DebtDialog";
import { DeleteDebtButton } from "@/components/debts/DeleteDebtButton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Pencil, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import { DEBT_TYPE_LABELS, DEBT_TYPE_ICONS } from "@/types";

export default async function DebtsPage() {
  const debts = await getDebts();

  const totalOutstanding = debts.reduce((s, d) => s + d.outstandingBalance, 0);
  const totalOriginal = debts.reduce((s, d) => s + d.totalAmount, 0);
  const avgInterest =
    debts.length > 0
      ? debts.reduce((s, d) => s + d.interestRate, 0) / debts.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">หนี้สิน</h1>
          <p className="text-slate-400 mt-1">ติดตามและจัดการหนี้สินของคุณ</p>
        </div>
        <DebtDialog
          trigger={
            <Button className="bg-orange-600 hover:bg-orange-500 text-white font-semibold">
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มหนี้สิน
            </Button>
          }
        />
      </div>

      {/* Summary */}
      {debts.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900 border border-orange-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">ยอดหนี้คงค้างรวม</p>
            <p className="text-lg font-bold text-orange-400">
              ฿{totalOutstanding.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">ยอดหนี้เริ่มต้นรวม</p>
            <p className="text-lg font-bold text-slate-300">
              ฿{totalOriginal.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">ดอกเบี้ยเฉลี่ย</p>
            <p className="text-lg font-bold text-yellow-400">
              {avgInterest.toFixed(2)}% / ปี
            </p>
          </div>
        </div>
      )}

      {/* Debt List */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-base">
            รายการหนี้สินทั้งหมด ({debts.length} รายการ)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {debts.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-lg mb-2">ยังไม่มีรายการหนี้สิน</p>
              <p className="text-sm mb-4">เพิ่มรายการหนี้สินเพื่อติดตามและวางแผนการชำระ</p>
              <DebtDialog
                trigger={
                  <Button className="bg-orange-600 hover:bg-orange-500 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มหนี้สิน
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="space-y-3">
              {debts.map((debt) => {
                const paidPercent = Math.round(
                  ((debt.totalAmount - debt.outstandingBalance) / debt.totalAmount) * 100
                );
                const monthlyInterest = (debt.outstandingBalance * debt.interestRate) / 100 / 12;

                return (
                  <div
                    key={debt.id}
                    className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Left */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <span className="text-2xl mt-0.5">{DEBT_TYPE_ICONS[debt.type]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-white">{debt.name}</p>
                            <Badge variant="outline" className="border-orange-500/30 text-orange-400 bg-orange-500/10 text-xs">
                              {DEBT_TYPE_LABELS[debt.type]}
                            </Badge>
                            {debt.dueDate && (
                              <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                ครบกำหนดวันที่ {debt.dueDate}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            เริ่ม {format(new Date(debt.startDate), "d MMM yyyy", { locale: th })}
                            {" · "}ดอกเบี้ย {debt.interestRate}% / ปี
                            {debt.minimumPayment ? ` · ชำระขั้นต่ำ ฿${debt.minimumPayment.toLocaleString("th-TH")}` : ""}
                          </p>

                          {/* Progress bar */}
                          <div className="mt-2">
                            <div className="flex justify-between text-xs text-slate-500 mb-1">
                              <span>ชำระแล้ว {paidPercent}%</span>
                              <span>คงเหลือ ฿{debt.outstandingBalance.toLocaleString("th-TH", { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-orange-500 rounded-full transition-all"
                                style={{ width: `${Math.min(paidPercent, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <p className="font-bold text-orange-400">
                          ฿{debt.outstandingBalance.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                        </p>
                        <p className="text-xs text-slate-500">
                          ดอกเบี้ย/เดือน ≈ ฿{monthlyInterest.toLocaleString("th-TH", { maximumFractionDigits: 0 })}
                        </p>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                          <DebtDialog
                            debt={debt}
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
                          <DeleteDebtButton id={debt.id} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
