'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardHeader } from '@/shared/components';
import { formatCurrency } from '@/shared/utils';
import styles from '../styles/Dashboard.module.css';

interface ExpenseChartProps {
  data: {
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
    color: string;
  }[];
}

export function ExpenseChart({ data }: ExpenseChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader title="Pengeluaran per Kategori" />
        <div className={styles.emptyState}>
          <p>Belum ada data pengeluaran</p>
        </div>
      </Card>
    );
  }

  const chartData = data.map((item) => ({
    name: item.categoryName,
    value: item.amount,
    color: item.color,
  }));

  return (
    <Card>
      <CardHeader title="Pengeluaran per Kategori" subtitle="Bulan ini" />
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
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
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              formatter={(value) => (
                <span style={{ color: '#374151', fontSize: '0.875rem' }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.categoryList}>
        {data.slice(0, 5).map((item) => (
          <div key={item.categoryId} className={styles.categoryItem}>
            <div className={styles.categoryLeft}>
              <span
                className={styles.categoryDot}
                style={{ backgroundColor: item.color }}
              />
              <span>{item.categoryName}</span>
            </div>
            <div className={styles.categoryRight}>
              <span className={styles.categoryAmount}>
                {formatCurrency(item.amount)}
              </span>
              <span className={styles.categoryPercent}>
                {item.percentage.toFixed(0)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
