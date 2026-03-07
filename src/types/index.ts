// Types untuk Management Keuangan Keluarga

export type TransactionType = 'income' | 'expense';

export type UserRole = 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  isDefault: boolean;
  createdBy?: string;
}

export interface Wallet {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'e-wallet' | 'credit-card';
  balance: number;
  icon: string;
  color: string;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  walletId: string;
  description: string;
  date: Date;
  notes?: string;
  attachmentUrl?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  category?: { id: string; name: string; icon: string; color: string };
  wallet?: { id: string; name: string; icon: string; color: string };
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: number; // 1-12
  year: number;
  spent: number;
  createdBy: string;
}

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  walletId: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Date;
  endDate?: Date;
  nextDueDate: Date;
  isActive: boolean;
  createdBy: string;
}

export interface MonthlyReport {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  byCategory: {
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
  }[];
}

export interface DashboardSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
  recentTransactions: Transaction[];
  budgetAlerts: {
    categoryId: string;
    categoryName: string;
    budgetAmount: number;
    spent: number;
    percentage: number;
  }[];
}

export interface FilterOptions {
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
  walletId?: string;
  type?: TransactionType;
  searchQuery?: string;
}
