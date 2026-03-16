"use client";

import { useTransition } from "react";
import { deleteDebt } from "@/actions/debts";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, Loader2 } from "lucide-react";

export function DeleteDebtButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!confirm("ต้องการลบรายการหนี้สินนี้ใช่ไหม?")) return;

    startTransition(async () => {
      const result = await deleteDebt(id);
      if (result.success) {
        toast.success("ลบหนี้สินสำเร็จ");
      } else {
        toast.error(result.error ?? "เกิดข้อผิดพลาด");
      }
    });
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleDelete}
      disabled={isPending}
      className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 h-8 w-8"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </Button>
  );
}
