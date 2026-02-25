'use client';

import { useDashboard } from '../hooks/useDashboard';
import { SummaryCards } from './SummaryCards';
import { RecentTransactions } from './RecentTransactions';
import { ExpenseChart } from './ExpenseChart';
import { TrendChart } from './TrendChart';
import { BudgetAlerts } from './BudgetAlerts';
import { getMonthName, getCurrentMonthYear } from '@/shared/utils';
import styles from '../styles/Dashboard.module.css';

export function Dashboard() {
  const {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    monthlyBalance,
    recentTransactions,
    expenseByCategory,
    budgetAlerts,
    monthlyTrend,
  } = useDashboard();

  const { month, year } = getCurrentMonthYear();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>
          {getMonthName(month)} {year}
        </p>
      </div>

      {/* Budget Alerts */}
      <BudgetAlerts alerts={budgetAlerts} />

      {/* Summary Cards */}
      <SummaryCards
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        monthlyBalance={monthlyBalance}
      />

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCol}>
          <ExpenseChart data={expenseByCategory} />
        </div>
        <div className={styles.chartCol}>
          <RecentTransactions transactions={recentTransactions} />
        </div>
      </div>

      {/* Trend Chart */}
      <TrendChart data={monthlyTrend} />
    </div>
  );
}
