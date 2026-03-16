"use client";

import { useTransition, useState } from "react";
import { createTransaction, updateTransaction } from "@/actions/transactions";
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
import type { Category, Transaction } from "@/types";

interface TransactionFormProps {
  categories: Category[];
  transaction?: Transaction;
  onSuccess?: () => void;
}

export function TransactionForm({ categories, transaction, onSuccess }: TransactionFormProps) {
  const [isPending, startTransition] = useTransition();
  const [type, setType] = useState<"INCOME" | "EXPENSE">(transaction?.type ?? "EXPENSE");
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "");

  const filteredCategories = categories.filter((c) => c.type === type);
  const isEdit = !!transaction;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("type", type);
    formData.set("categoryId", categoryId);

    startTransition(async () => {
      const result = isEdit
        ? await updateTransaction(transaction.id, formData)
        : await createTransaction(formData);

      if (result.success) {
        toast.success(isEdit ? "แก้ไขรายการสำเร็จ" : "เพิ่มรายการสำเร็จ");
        onSuccess?.();
      } else {
        toast.error(result.error ?? "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Type Toggle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => { setType("INCOME"); setCategoryId(""); }}
          className={`py-2 rounded-lg text-sm font-medium transition-colors border ${
            type === "INCOME"
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
              : "border-slate-700 text-slate-400 hover:border-slate-600"
          }`}
        >
          + รายรับ
        </button>
        <button
          type="button"
          onClick={() => { setType("EXPENSE"); setCategoryId(""); }}
          className={`py-2 rounded-lg text-sm font-medium transition-colors border ${
            type === "EXPENSE"
              ? "bg-red-500/20 border-red-500/50 text-red-400"
              : "border-slate-700 text-slate-400 hover:border-slate-600"
          }`}
        >
          - รายจ่าย
        </button>
      </div>

      {/* Amount */}
      <div className="space-y-2">
        <Label className="text-slate-300">จำนวนเงิน (บาท)</Label>
        <Input
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          defaultValue={transaction?.amount}
          required
          className="bg-slate-800 border-slate-700 text-white"
        />
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="text-slate-300">หมวดหมู่</Label>
        <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? "")}>
          <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
            <SelectValue placeholder="เลือกหมวดหมู่" />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            {filteredCategories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id} className="text-white hover:bg-slate-700">
                {cat.icon} {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label className="text-slate-300">รายละเอียด (ไม่บังคับ)</Label>
        <Input
          name="description"
          type="text"
          placeholder="เช่น ค่าอาหารกลางวัน"
          defaultValue={transaction?.description ?? ""}
          className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
        />
      </div>

      {/* Date */}
      <div className="space-y-2">
        <Label className="text-slate-300">วันที่</Label>
        <Input
          name="date"
          type="date"
          required
          defaultValue={
            transaction
              ? format(new Date(transaction.date), "yyyy-MM-dd")
              : format(new Date(), "yyyy-MM-dd")
          }
          className="bg-slate-800 border-slate-700 text-white"
        />
      </div>

      <Button
        type="submit"
        disabled={isPending || !categoryId}
        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {isEdit ? "กำลังแก้ไข..." : "กำลังเพิ่ม..."}
          </>
        ) : (
          isEdit ? "บันทึกการแก้ไข" : "เพิ่มรายการ"
        )}
      </Button>
    </form>
  );
}
