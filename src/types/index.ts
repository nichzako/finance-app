export type TransactionType = "INCOME" | "EXPENSE";

export type DebtType =
  | "MORTGAGE"
  | "CREDIT_CARD"
  | "PERSONAL_LOAN"
  | "CAR_LOAN"
  | "OTHER";

export type PeriodFilter = "week" | "month" | "year";

export const DEBT_TYPE_LABELS: Record<DebtType, string> = {
  MORTGAGE: "หนี้บ้าน / ที่อยู่อาศัย",
  CREDIT_CARD: "บัตรเครดิต",
  PERSONAL_LOAN: "สินเชื่อส่วนบุคคล",
  CAR_LOAN: "สินเชื่อรถยนต์",
  OTHER: "อื่นๆ",
};

export const DEBT_TYPE_ICONS: Record<DebtType, string> = {
  MORTGAGE: "🏠",
  CREDIT_CARD: "💳",
  PERSONAL_LOAN: "🏦",
  CAR_LOAN: "🚗",
  OTHER: "📋",
};

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: TransactionType;
  userId: string | null;
  isDefault: boolean;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  amount: number;
  description: string | null;
  date: Date;
  type: TransactionType;
  categoryId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  category: Category;
}

export interface TransactionWithCategory extends Transaction {
  category: Category;
}

export interface Debt {
  id: string;
  name: string;
  type: DebtType;
  totalAmount: number;
  outstandingBalance: number;
  interestRate: number;
  minimumPayment: number | null;
  dueDate: number | null;
  startDate: Date;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  totalDebt: number;
  recentTransactions: TransactionWithCategory[];
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}
