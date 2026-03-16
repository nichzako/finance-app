"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DebtForm } from "./DebtForm";
import type { Debt } from "@/types";

interface DebtDialogProps {
  debt?: Debt;
  trigger: React.ReactNode;
}

export function DebtDialog({ debt, trigger }: DebtDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <span onClick={() => setOpen(true)} style={{ display: "contents" }}>
        {trigger}
      </span>
      <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">
            {debt ? "แก้ไขหนี้สิน" : "เพิ่มหนี้สินใหม่"}
          </DialogTitle>
        </DialogHeader>
        <DebtForm debt={debt} onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
