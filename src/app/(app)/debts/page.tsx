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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">หนี้สิน</h1>
          <p className="text-slate-400 text-sm mt-0.5">ติดตามและจัดการหนี้สินของคุณ</p>
        </div>
        <DebtDialog
          trigger={
            <Button className="bg-orange-600 hover:bg-orange-500 text-white font-semibold shrink-0">
              <Plus className="w-4 h-4 md:mr-2" />
              <span className="hidden md:inline">เพิ่มหนี้สิน</span>
            </Button>
          }
        />
      </div>

      {/* Summary */}
      {debts.length > 0 && (
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          <div className="bg-slate-900 border border-orange-500/20 rounded-xl p-3 md:p-4">
            <p className="text-[10px] md:text-xs text-slate-500 mb-1">ยอดหนี้คงค้าง</p>
            <p className="text-sm md:text-lg font-bold text-orange-400 leading-tight">
              ฿{totalOutstanding.toLocaleString("th-TH", { minimumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 md:p-4">
            <p className="text-[10px] md:text-xs text-slate-500 mb-1">ยอดหนี้เริ่มต้น</p>
            <p className="text-sm md:text-lg font-bold text-slate-300 leading-tight">
              ฿{totalOriginal.toLocaleString("th-TH", { minimumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 md:p-4">
            <p className="text-[10px] md:text-xs text-slate-500 mb-1">ดอกเบี้ยเฉลี่ย</p>
            <p className="text-sm md:text-lg font-bold text-yellow-400 leading-tight">
              {avgInterest.toFixed(1)}%/ปี
            </p>
          </div>
        </div>
      )}

      {/* Debt List */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-base">
            รายการหนี้สินทั้งหมด ({debts.length} รายการ)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 md:px-6">
          {debts.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-base mb-2">ยังไม่มีรายการหนี้สิน</p>
              <p className="text-sm mb-4 px-4">เพิ่มรายการหนี้สินเพื่อติดตามและวางแผนการชำระ</p>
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
                const monthlyInterest =
                  (debt.outstandingBalance * debt.interestRate) / 100 / 12;

                return (
                  <div
                    key={debt.id}
                    className="p-3 md:p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-colors"
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 flex-1 min-w-0">
                        <span className="text-xl mt-0.5 shrink-0">{DEBT_TYPE_ICONS[debt.type]}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white text-sm leading-tight">{debt.name}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <Badge variant="outline" className="border-orange-500/30 text-orange-400 bg-orange-500/10 text-[10px] px-1.5 py-0">
                              {DEBT_TYPE_LABELS[debt.type]}
                            </Badge>
                            {debt.dueDate && (
                              <Badge variant="outline" className="border-slate-600 text-slate-400 text-[10px] px-1.5 py-0">
                                <AlertCircle className="w-2.5 h-2.5 mr-0.5" />
                                ครบวันที่ {debt.dueDate}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Amount + Actions */}
                      <div className="flex items-start gap-1 shrink-0">
                        <div className="text-right">
                          <p className="font-bold text-orange-400 text-sm">
                            ฿{debt.outstandingBalance.toLocaleString("th-TH", { minimumFractionDigits: 0 })}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            ≈฿{monthlyInterest.toLocaleString("th-TH", { maximumFractionDigits: 0 })}/เดือน
                          </p>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <DebtDialog
                            debt={debt}
                            trigger={
                              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-700 h-7 w-7">
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                            }
                          />
                          <DeleteDebtButton id={debt.id} />
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <p className="text-xs text-slate-500 mt-2 ml-8">
                      เริ่ม {format(new Date(debt.startDate), "d MMM yyyy", { locale: th })}
                      {" · "}ดอกเบี้ย {debt.interestRate}%/ปี
                      {debt.minimumPayment ? ` · ขั้นต่ำ ฿${debt.minimumPayment.toLocaleString("th-TH")}` : ""}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-2 ml-8">
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                        <span>ชำระแล้ว {paidPercent}%</span>
                        <span>จาก ฿{debt.totalAmount.toLocaleString("th-TH", { minimumFractionDigits: 0 })}</span>
                      </div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all"
                          style={{ width: `${Math.min(paidPercent, 100)}%` }}
                        />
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
