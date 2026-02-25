'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardHeader } from '@/shared/components';
import { formatCurrency } from '@/shared/utils';
import styles from '../styles/Dashboard.module.css';

interface TrendChartProps {
  data: {
    month: string;
    income: number;
    expense: number;
  }[];
}

export function TrendChart({ data }: TrendChartProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader title="Tren Bulanan" />
        <div className={styles.emptyState}>
          <p>Belum ada data</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Tren Bulanan" subtitle="6 bulan terakhir" />
      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="month"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={{ stroke: '#e5e7eb' }}
            />
            <YAxis
              tick={{ fill: '#6b7280', fontSize: 12 }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickFormatter={(value) =>
                new Intl.NumberFormat('id-ID', {
                  notation: 'compact',
                  compactDisplay: 'short',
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
              labelStyle={{ color: '#111827', fontWeight: 600 }}
            />
            <Legend
              formatter={(value) => (
                <span style={{ color: '#374151', fontSize: '0.875rem' }}>
                  {value === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </span>
              )}
            />
            <Bar dataKey="income" name="income" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
