"use client";

import { useTransition, useState } from "react";
import { createDebt, updateDebt } from "@/actions/debts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import { DEBT_TYPE_LABELS, DEBT_TYPE_ICONS, type Debt, type DebtType } from "@/types";

const DEBT_TYPES: DebtType[] = ["MORTGAGE", "CREDIT_CARD", "PERSONAL_LOAN", "CAR_LOAN", "OTHER"];

interface DebtFormProps {
  debt?: Debt;
  onSuccess?: () => void;
}

export function DebtForm({ debt, onSuccess }: DebtFormProps) {
  const [isPending, startTransition] = useTransition();
  const [debtType, setDebtType] = useState<DebtType>(debt?.type ?? "CREDIT_CARD");
  const isEdit = !!debt;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("type", debtType);

    startTransition(async () => {
      const result = isEdit
        ? await updateDebt(debt.id, formData)
        : await createDebt(formData);

      if (result.success) {
        toast.success(isEdit ? "แก้ไขหนี้สินสำเร็จ" : "เพิ่มหนี้สินสำเร็จ");
        onSuccess?.();
      } else {
        toast.error(result.error ?? "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* ประเภทหนี้ */}
      <div className="space-y-2">
        <Label className="text-slate-300">ประเภทหนี้สิน</Label>
        <Select value={debtType} onValueChange={(v) => setDebtType((v ?? "OTHER") as DebtType)}>
          <SelectTrigger className="bg-slate-800 border-slate-700 text-white w-full">
            <SelectValue placeholder="เลือกประเภทหนี้" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            {DEBT_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="text-white">
                {DEBT_TYPE_ICONS[type]} {DEBT_TYPE_LABELS[type]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ชื่อหนี้ */}
      <div className="space-y-2">
        <Label className="text-slate-300">ชื่อหนี้สิน</Label>
        <Input
          name="name"
          placeholder="เช่น บัตรกรุงเทพ Platinum"
          defaultValue={debt?.name}
          required
          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
        />
      </div>

      {/* ยอดหนี้รวม + ยอดคงค้าง */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-slate-300">ยอดหนี้เริ่มต้น (บาท)</Label>
          <Input
            name="totalAmount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            defaultValue={debt?.totalAmount}
            required
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">ยอดคงค้าง (บาท)</Label>
          <Input
            name="outstandingBalance"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            defaultValue={debt?.outstandingBalance}
            required
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
      </div>

      {/* ดอกเบี้ย + ยอดขั้นต่ำ */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-slate-300">ดอกเบี้ยต่อปี (%)</Label>
          <Input
            name="interestRate"
            type="number"
            step="0.01"
            min="0"
            max="100"
            placeholder="เช่น 18.00"
            defaultValue={debt?.interestRate}
            required
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">ยอดชำระขั้นต่ำ (บาท)</Label>
          <Input
            name="minimumPayment"
            type="number"
            step="0.01"
            min="0"
            placeholder="ไม่บังคับ"
            defaultValue={debt?.minimumPayment ?? ""}
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
      </div>

      {/* วันครบกำหนด + วันเริ่มหนี้ */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-slate-300">วันครบกำหนด (1-31)</Label>
          <Input
            name="dueDate"
            type="number"
            min="1"
            max="31"
            placeholder="ไม่บังคับ"
            defaultValue={debt?.dueDate ?? ""}
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300">วันที่เริ่มหนี้</Label>
          <Input
            name="startDate"
            type="date"
            required
            defaultValue={
              debt
                ? format(new Date(debt.startDate), "yyyy-MM-dd")
                : format(new Date(), "yyyy-MM-dd")
            }
            className="bg-slate-800 border-slate-700 text-white"
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="w-full bg-orange-600 hover:bg-orange-500 text-white font-semibold"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {isEdit ? "กำลังแก้ไข..." : "กำลังเพิ่ม..."}
          </>
        ) : (
          isEdit ? "บันทึกการแก้ไข" : "เพิ่มหนี้สิน"
        )}
      </Button>
    </form>
  );
}
