import type { MenuCategory } from "@/types/menu";

export const expenseCategories = [
  "Sewa tempat",
  "Listrik dan air",
  "Gas",
  "Internet",
  "Perlengkapan",
  "Perawatan alat",
  "Transportasi",
  "Promosi",
  "Pajak dan izin",
  "Lain-lain",
] as const;
export type ExpenseCategory = (typeof expenseCategories)[number];

export type Expense = {
  id: string;
  day: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
};

/** Modal per porsi yang berlaku sekarang. Null berarti belum diisi. */
export type MenuCost = {
  menuId: string;
  variantId: string;
  name: string;
  category: MenuCategory;
  price: number;
  cost: number | null;
};

type Amount = { label: string; amount: number };

export type IncomeStatement = {
  from: string;
  to: string;
  transactions: number;
  grossSales: number;
  discount: number;
  /** Penjualan setelah diskon, sama dengan omzet. */
  revenue: number;
  costs: Amount[];
  totalCost: number;
  grossProfit: number;
  payroll: number;
  expenses: Amount[];
  totalExpenses: number;
  netProfit: number;
};

export type FinanceReport = {
  current: IncomeStatement;
  previous: IncomeStatement;
  /** Omzet untuk menutup gaji dan biaya. Null jika tidak bisa dihitung. */
  breakEven: number | null;
  /** Data yang belum diisi, sehingga laba terlihat lebih besar. */
  missing: {
    costItems: string[];
    costSales: number;
    payrollMonths: string[];
    hasExpenses: boolean;
  };
  days: { day: string; transactions: number; revenue: number; cost: number }[];
  items: { name: string; qty: number; sales: number; cost: number | null }[];
  methods: { method: string; transactions: number; revenue: number }[];
  expenses: Expense[];
};
