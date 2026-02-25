'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Edit2,
  Trash2,
  MoreVertical,
} from 'lucide-react';
import { Card } from '@/shared/components';
import { formatCurrency, formatDate } from '@/shared/utils';
import { useTransactions } from '../hooks/useTransactions';
import { Transaction } from '@/types';
import styles from '../styles/Transactions.module.css';

interface TransactionListProps {
  onEdit: (transaction: Transaction) => void;
}

export function TransactionList({ onEdit }: TransactionListProps) {
  const { transactions, removeTransaction, getCategoryById, getWalletById } = useTransactions();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Yakin ingin menghapus transaksi ini?')) {
      await removeTransaction(id);
    }
    setActiveMenu(null);
  };

  if (transactions.length === 0) {
    return (
      <Card>
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>Belum ada transaksi</p>
          <p className={styles.emptyDesc}>
            Mulai catat pengeluaran dan pemasukan Anda
          </p>
        </div>
      </Card>
    );
  }

  // Group transactions by date
  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const date = new Date(transaction.date).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
    return groups;
  }, {} as Record<string, Transaction[]>);

  return (
    <div className={styles.listContainer}>
      {Object.entries(groupedTransactions).map(([date, txs]) => (
        <div key={date} className={styles.dateGroup}>
          <div className={styles.dateHeader}>
            <span>{formatDate(new Date(date))}</span>
            <span className={styles.dateCount}>{txs.length} transaksi</span>
          </div>
          <Card padding="none">
            {txs.map((transaction, index) => {
              const category = getCategoryById(transaction.categoryId);
              const wallet = getWalletById(transaction.walletId);
              const isIncome = transaction.type === 'income';

              return (
                <div
                  key={transaction.id}
                  className={`${styles.transactionItem} ${
                    index !== txs.length - 1 ? styles.withBorder : ''
                  }`}
                >
                  <div className={styles.transactionLeft}>
                    <div
                      className={styles.transactionIcon}
                      style={{
                        backgroundColor: category?.color + '20',
                        color: category?.color,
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
                      {transaction.notes && (
                        <p className={styles.transactionNotes}>
                          {transaction.notes}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className={styles.transactionRight}>
                    <p
                      className={styles.transactionAmount}
                      style={{ color: isIncome ? '#10b981' : '#ef4444' }}
                    >
                      {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
                    </p>
                    <div className={styles.actionWrapper}>
                      <button
                        className={styles.actionBtn}
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === transaction.id ? null : transaction.id
                          )
                        }
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {activeMenu === transaction.id && (
                        <div className={styles.actionMenu}>
                          <button
                            className={styles.menuItem}
                            onClick={() => {
                              onEdit(transaction);
                              setActiveMenu(null);
                            }}
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            className={`${styles.menuItem} ${styles.danger}`}
                            onClick={() => handleDelete(transaction.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      ))}
    </div>
  );
}
