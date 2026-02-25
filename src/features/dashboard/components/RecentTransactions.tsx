'use client';

import Link from 'next/link';
import { ArrowUpRight, ArrowDownRight, ChevronRight } from 'lucide-react';
import { Card, CardHeader } from '@/shared/components';
import { formatCurrency, formatShortDate } from '@/shared/utils';
import { useStore } from '@/store/useStore';
import { Transaction } from '@/types';
import styles from '../styles/Dashboard.module.css';

interface RecentTransactionsProps {
  transactions: Transaction[];
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const { getCategoryById, getWalletById } = useStore();

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader title="Transaksi Terakhir" />
        <div className={styles.emptyState}>
          <p>Belum ada transaksi</p>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="none">
      <div className={styles.cardHeaderPadded}>
        <CardHeader
          title="Transaksi Terakhir"
          action={
            <Link href="/transactions" className={styles.viewAllLink}>
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </Link>
          }
        />
      </div>
      <div className={styles.transactionList}>
        {transactions.map((transaction) => {
          const category = getCategoryById(transaction.categoryId);
          const wallet = getWalletById(transaction.walletId);
          const isIncome = transaction.type === 'income';

          return (
            <div key={transaction.id} className={styles.transactionItem}>
              <div className={styles.transactionLeft}>
                <div
                  className={styles.transactionIcon}
                  style={{
                    backgroundColor: isIncome ? '#ecfdf5' : '#fef2f2',
                    color: isIncome ? '#10b981' : '#ef4444',
                  }}
                >
                  {isIncome ? (
                    <ArrowUpRight className="w-4 h-4" />
                  ) : (
                    <ArrowDownRight className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className={styles.transactionDesc}>
                    {transaction.description}
                  </p>
                  <p className={styles.transactionMeta}>
                    {category?.name} • {wallet?.name}
                  </p>
                </div>
              </div>
              <div className={styles.transactionRight}>
                <p
                  className={styles.transactionAmount}
                  style={{ color: isIncome ? '#10b981' : '#ef4444' }}
                >
                  {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
                </p>
                <p className={styles.transactionDate}>
                  {formatShortDate(transaction.date)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
