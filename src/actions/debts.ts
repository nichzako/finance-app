"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult, Debt } from "@/types";

const debtSchema = z.object({
  name: z.string().min(1, "กรุณากรอกชื่อหนี้สิน"),
  type: z.enum(["MORTGAGE", "CREDIT_CARD", "PERSONAL_LOAN", "CAR_LOAN", "OTHER"]),
  totalAmount: z.coerce.number().positive("ยอดหนี้รวมต้องมากกว่า 0"),
  outstandingBalance: z.coerce.number().min(0, "ยอดคงค้างต้องไม่ติดลบ"),
  interestRate: z.coerce.number().min(0, "อัตราดอกเบี้ยต้องไม่ติดลบ").max(100),
  minimumPayment: z.coerce.number().min(0).optional(),
  dueDate: z.coerce.number().min(1).max(31).optional(),
  startDate: z.string().min(1, "กรุณาเลือกวันที่เริ่มหนี้"),
});

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

export async function getDebts(): Promise<Debt[]> {
  const userId = await requireAuth();

  const debts = await prisma.debt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return debts as unknown as Debt[];
}

export async function createDebt(formData: FormData): Promise<ActionResult> {
  const userId = await requireAuth();

  const raw = {
    name: formData.get("name"),
    type: formData.get("type"),
    totalAmount: formData.get("totalAmount"),
    outstandingBalance: formData.get("outstandingBalance"),
    interestRate: formData.get("interestRate"),
    minimumPayment: formData.get("minimumPayment") || undefined,
    dueDate: formData.get("dueDate") || undefined,
    startDate: formData.get("startDate"),
  };

  const parsed = debtSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { name, type, totalAmount, outstandingBalance, interestRate, minimumPayment, dueDate, startDate } = parsed.data;

  await prisma.debt.create({
    data: {
      name,
      type,
      totalAmount,
      outstandingBalance,
      interestRate,
      minimumPayment: minimumPayment ?? null,
      dueDate: dueDate ?? null,
      startDate: new Date(startDate),
      userId,
    },
  });

  revalidatePath("/debts");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateDebt(id: string, formData: FormData): Promise<ActionResult> {
  const userId = await requireAuth();

  const existing = await prisma.debt.findFirst({ where: { id, userId } });
  if (!existing) return { success: false, error: "ไม่พบรายการหนี้สินที่ต้องการแก้ไข" };

  const raw = {
    name: formData.get("name"),
    type: formData.get("type"),
    totalAmount: formData.get("totalAmount"),
    outstandingBalance: formData.get("outstandingBalance"),
    interestRate: formData.get("interestRate"),
    minimumPayment: formData.get("minimumPayment") || undefined,
    dueDate: formData.get("dueDate") || undefined,
    startDate: formData.get("startDate"),
  };

  const parsed = debtSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { name, type, totalAmount, outstandingBalance, interestRate, minimumPayment, dueDate, startDate } = parsed.data;

  await prisma.debt.update({
    where: { id },
    data: {
      name,
      type,
      totalAmount,
      outstandingBalance,
      interestRate,
      minimumPayment: minimumPayment ?? null,
      dueDate: dueDate ?? null,
      startDate: new Date(startDate),
    },
  });

  revalidatePath("/debts");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteDebt(id: string): Promise<ActionResult> {
  const userId = await requireAuth();

  const existing = await prisma.debt.findFirst({ where: { id, userId } });
  if (!existing) return { success: false, error: "ไม่พบรายการหนี้สินที่ต้องการลบ" };

  await prisma.debt.delete({ where: { id } });

  revalidatePath("/debts");
  revalidatePath("/dashboard");
  return { success: true };
}
