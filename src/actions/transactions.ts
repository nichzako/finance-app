"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult, DashboardStats, PeriodFilter, TransactionWithCategory } from "@/types";

const transactionSchema = z.object({
  amount: z.coerce.number().positive("จำนวนเงินต้องมากกว่า 0"),
  description: z.string().optional(),
  date: z.string().min(1, "กรุณาเลือกวันที่"),
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.string().min(1, "กรุณาเลือกหมวดหมู่"),
});

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

// Compute date range from period filter
function getDateRange(period: PeriodFilter): { gte: Date; lte: Date } {
  const now = new Date();

  if (period === "week") {
    const day = now.getDay(); // 0=Sun
    const diffToMon = (day === 0 ? -6 : 1 - day);
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMon);
    monday.setHours(0, 0, 0, 0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return { gte: monday, lte: sunday };
  }

  if (period === "year") {
    return {
      gte: new Date(now.getFullYear(), 0, 1),
      lte: new Date(now.getFullYear(), 11, 31, 23, 59, 59),
    };
  }

  // default: month
  return {
    gte: new Date(now.getFullYear(), now.getMonth(), 1),
    lte: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59),
  };
}

export async function getTransactions(period?: PeriodFilter): Promise<TransactionWithCategory[]> {
  const userId = await requireAuth();

  const where = period
    ? { userId, date: getDateRange(period) }
    : { userId };

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });

  return transactions as unknown as TransactionWithCategory[];
}

export async function getDashboardStats(period: PeriodFilter = "month"): Promise<DashboardStats> {
  const userId = await requireAuth();
  const dateRange = getDateRange(period);

  const [incomeAgg, expenseAgg, recentTransactions, debtAgg] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: "INCOME", date: dateRange },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "EXPENSE", date: dateRange },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: { userId, date: dateRange },
      include: { category: true },
      orderBy: { date: "desc" },
      take: 5,
    }),
    prisma.debt.aggregate({
      where: { userId },
      _sum: { outstandingBalance: true },
    }),
  ]);

  const totalIncome = incomeAgg._sum.amount ?? 0;
  const totalExpense = expenseAgg._sum.amount ?? 0;

  return {
    totalBalance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
    totalDebt: debtAgg._sum.outstandingBalance ?? 0,
    recentTransactions: recentTransactions as unknown as TransactionWithCategory[],
  };
}

export async function getCategories() {
  const userId = await requireAuth();

  const categories = await prisma.category.findMany({
    where: {
      OR: [{ isDefault: true }, { userId }],
    },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  return categories;
}

export async function createTransaction(formData: FormData): Promise<ActionResult> {
  const userId = await requireAuth();

  const raw = {
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
    type: formData.get("type"),
    categoryId: formData.get("categoryId"),
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { amount, description, date, type, categoryId } = parsed.data;

  await prisma.transaction.create({
    data: { amount, description: description || null, date: new Date(date), type, categoryId, userId },
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}

export async function updateTransaction(id: string, formData: FormData): Promise<ActionResult> {
  const userId = await requireAuth();

  const existing = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!existing) return { success: false, error: "ไม่พบรายการที่ต้องการแก้ไข" };

  const raw = {
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
    type: formData.get("type"),
    categoryId: formData.get("categoryId"),
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { amount, description, date, type, categoryId } = parsed.data;

  await prisma.transaction.update({
    where: { id },
    data: { amount, description: description || null, date: new Date(date), type, categoryId },
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  const userId = await requireAuth();

  const existing = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!existing) return { success: false, error: "ไม่พบรายการที่ต้องการลบ" };

  await prisma.transaction.delete({ where: { id } });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  return { success: true };
}
