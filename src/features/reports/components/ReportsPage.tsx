'use client';

import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { Download, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Button, Card, CardHeader, Select } from '@/shared/components';
import { useStore } from '@/store/useStore';
import { formatCurrency, getMonthName } from '@/shared/utils';
import styles from '../styles/Reports.module.css';

export function ReportsPage() {
  const { transactions, categories } = useStore();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Get available years from transactions
  const years = useMemo(() => {
    const yearSet = new Set(
      transactions.map((t) => new Date(t.date).getFullYear())
    );
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [transactions]);

  // Monthly summary
  const monthlyData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      month: getMonthName(i).substring(0, 3),
      income: 0,
      expense: 0,
      balance: 0,
    }));

    transactions.forEach((t) => {
      const date = new Date(t.date);
      if (date.getFullYear() === selectedYear) {
        const monthIndex = date.getMonth();
        if (t.type === 'income') {
          months[monthIndex].income += t.amount;
        } else {
          months[monthIndex].expense += t.amount;
        }
        months[monthIndex].balance = months[monthIndex].income - months[monthIndex].expense;
      }
    });

    return months;
  }, [transactions, selectedYear]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const expenseCategories = categories.filter((c) => c.type === 'expense');
    const categoryTotals = expenseCategories.map((category) => {
      const total = transactions
        .filter((t) => {
          const date = new Date(t.date);
          return (
            t.type === 'expense' &&
            t.categoryId === category.id &&
            date.getFullYear() === selectedYear
          );
        })
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        name: category.name,
        value: total,
        color: category.color,
      };
    }).filter((c) => c.value > 0);

    return categoryTotals;
  }, [transactions, categories, selectedYear]);

  // Yearly summary
  const yearSummary = useMemo(() => {
    const yearTransactions = transactions.filter(
      (t) => new Date(t.date).getFullYear() === selectedYear
    );

    const totalIncome = yearTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = yearTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: yearTransactions.length,
    };
  }, [transactions, selectedYear]);

  const handleExport = () => {
    // Export logic here
    alert('Fitur export akan segera tersedia!');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Laporan</h1>
          <p className={styles.subtitle}>Analisis keuangan Anda</p>
        </div>
        <div className={styles.headerActions}>
          <Select
            value={selectedYear.toString()}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            options={years.map((y) => ({ value: y.toString(), label: y.toString() }))}
          />
          <Button variant="secondary" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        <Card className={styles.summaryCard}>
          <div className={styles.summaryContent}>
            <div>
              <p className={styles.summaryLabel}>Total Pemasukan</p>
              <p className={styles.summaryValue} style={{ color: '#10b981' }}>
                {formatCurrency(yearSummary.totalIncome)}
              </p>
            </div>
            <div className={styles.summaryIcon} style={{ backgroundColor: '#ecfdf5' }}>
              <TrendingUp className="w-5 h-5" style={{ color: '#10b981' }} />
            </div>
          </div>
        </Card>

        <Card className={styles.summaryCard}>
          <div className={styles.summaryContent}>
            <div>
              <p className={styles.summaryLabel}>Total Pengeluaran</p>
              <p className={styles.summaryValue} style={{ color: '#ef4444' }}>
                {formatCurrency(yearSummary.totalExpense)}
              </p>
            </div>
            <div className={styles.summaryIcon} style={{ backgroundColor: '#fef2f2' }}>
              <TrendingDown className="w-5 h-5" style={{ color: '#ef4444' }} />
            </div>
          </div>
        </Card>

        <Card className={styles.summaryCard}>
          <div className={styles.summaryContent}>
            <div>
              <p className={styles.summaryLabel}>Saldo Tahun Ini</p>
              <p
                className={styles.summaryValue}
                style={{ color: yearSummary.balance >= 0 ? '#10b981' : '#ef4444' }}
              >
                {formatCurrency(yearSummary.balance)}
              </p>
            </div>
            <div
              className={styles.summaryIcon}
              style={{ backgroundColor: yearSummary.balance >= 0 ? '#ecfdf5' : '#fef2f2' }}
            >
              <Wallet
                className="w-5 h-5"
                style={{ color: yearSummary.balance >= 0 ? '#10b981' : '#ef4444' }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className={styles.chartsGrid}>
        {/* Monthly Trend */}
        <Card className={styles.chartCard}>
          <CardHeader title="Tren Bulanan" subtitle={`Tahun ${selectedYear}`} />
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat('id-ID', {
                      notation: 'compact',
                    }).format(value)
                  }
                />
                <Tooltip
                  formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                  }}
                />
                <Legend />
                <Bar dataKey="income" name="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card className={styles.chartCard}>
          <CardHeader title="Pengeluaran per Kategori" subtitle={`Tahun ${selectedYear}`} />
          <div className={styles.chartWrapper}>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className={styles.emptyChart}>
                <p>Belum ada data pengeluaran</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Balance Trend */}
      <Card>
        <CardHeader title="Tren Saldo" subtitle={`Tahun ${selectedYear}`} />
        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 12 }}
                tickFormatter={(value) =>
                  new Intl.NumberFormat('id-ID', {
                    notation: 'compact',
                  }).format(value)
                }
              />
              <Tooltip
                formatter={(value: number | undefined) => formatCurrency(value ?? 0)}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="balance"
                name="Saldo"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
