// Dashboard Service - Processor untuk koneksi dengan backend
import { Transaction, Category, Budget, Wallet } from '@/types';
import { getCurrentMonthYear } from '@/shared/utils';

export interface DashboardData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
  recentTransactions: Transaction[];
  expenseByCategory: {
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
    color: string;
  }[];
  budgetAlerts: {
    categoryId: string;
    categoryName: string;
    budgetAmount: number;
    spent: number;
    percentage: number;
  }[];
  monthlyTrend: {
    month: string;
    income: number;
    expense: number;
  }[];
}

// Calculate dashboard data from local state
export function calculateDashboardData(
  transactions: Transaction[],
  categories: Category[],
  budgets: Budget[],
  wallets: Wallet[]
): DashboardData {
  const { month, year } = getCurrentMonthYear();

  // Filter transactions for current month
  const monthTransactions = transactions.filter((t) => {
    const date = new Date(t.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  // Calculate totals
  const monthlyIncome = monthTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  // Calculate expense by category
  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const expenseByCategory = expenseCategories.map((category) => {
    const amount = monthTransactions
      .filter((t) => t.type === 'expense' && t.categoryId === category.id)
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      categoryId: category.id,
      categoryName: category.name,
      amount,
      percentage: monthlyExpense > 0 ? (amount / monthlyExpense) * 100 : 0,
      color: category.color,
    };
  }).filter((c) => c.amount > 0);

  // Calculate budget alerts
  const budgetAlerts = budgets
    .filter((b) => b.month === month && b.year === year)
    .map((budget) => {
      const spent = monthTransactions
        .filter((t) => t.type === 'expense' && t.categoryId === budget.categoryId)
        .reduce((sum, t) => sum + t.amount, 0);

      const category = categories.find((c) => c.id === budget.categoryId);

      return {
        categoryId: budget.categoryId,
        categoryName: category?.name || 'Unknown',
        budgetAmount: budget.amount,
        spent,
        percentage: (spent / budget.amount) * 100,
      };
    })
    .filter((b) => b.percentage >= 80);

  // Calculate monthly trend (last 6 months)
  const monthlyTrend = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  for (let i = 5; i >= 0; i--) {
    const targetDate = new Date(year, month - i, 1);
    const targetMonth = targetDate.getMonth();
    const targetYear = targetDate.getFullYear();

    const monthTx = transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getMonth() === targetMonth && date.getFullYear() === targetYear;
    });

    const income = monthTx
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    monthlyTrend.push({
      month: monthNames[targetMonth],
      income,
      expense,
    });
  }

  // Get recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    monthlyBalance: monthlyIncome - monthlyExpense,
    recentTransactions,
    expenseByCategory,
    budgetAlerts,
    monthlyTrend,
  };
}

// Future: Fetch dashboard data from backend
export async function fetchDashboardData(): Promise<DashboardData | null> {
  // TODO: Implement API call
  // const response = await fetch('/api/dashboard');
  // return response.json();
  return null;
}
