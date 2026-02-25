'use client';

import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { Card } from '@/shared/components';
import { formatCurrency } from '@/shared/utils';
import styles from '../styles/Dashboard.module.css';

interface SummaryCardsProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyBalance: number;
}

export function SummaryCards({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyBalance,
}: SummaryCardsProps) {
  const cards = [
    {
      title: 'Total Saldo',
      value: totalBalance,
      icon: Wallet,
      color: 'blue',
      bgColor: '#eff6ff',
      iconColor: '#3b82f6',
    },
    {
      title: 'Pemasukan Bulan Ini',
      value: monthlyIncome,
      icon: TrendingUp,
      color: 'green',
      bgColor: '#ecfdf5',
      iconColor: '#10b981',
    },
    {
      title: 'Pengeluaran Bulan Ini',
      value: monthlyExpense,
      icon: TrendingDown,
      color: 'red',
      bgColor: '#fef2f2',
      iconColor: '#ef4444',
    },
    {
      title: 'Saldo Bulan Ini',
      value: monthlyBalance,
      icon: PiggyBank,
      color: monthlyBalance >= 0 ? 'green' : 'red',
      bgColor: monthlyBalance >= 0 ? '#ecfdf5' : '#fef2f2',
      iconColor: monthlyBalance >= 0 ? '#10b981' : '#ef4444',
    },
  ];

  return (
    <div className={styles.summaryGrid}>
      {cards.map((card, index) => (
        <Card key={index} className={styles.summaryCard}>
          <div className={styles.cardContent}>
            <div>
              <p className={styles.cardLabel}>{card.title}</p>
              <p
                className={styles.cardValue}
                style={{ color: card.iconColor }}
              >
                {formatCurrency(card.value)}
              </p>
            </div>
            <div
              className={styles.iconWrapper}
              style={{ backgroundColor: card.bgColor }}
            >
              <card.icon
                className={styles.icon}
                style={{ color: card.iconColor }}
              />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
