'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/components';
import { TransactionList } from './TransactionList';
import { TransactionFilters } from './TransactionFilters';
import { TransactionForm } from './TransactionForm';
import { Transaction } from '@/types';
import styles from '../styles/Transactions.module.css';

export function TransactionsPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingTransaction(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Transaksi</h1>
          <p className={styles.subtitle}>Kelola semua transaksi keuangan Anda</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Tambah Transaksi
        </Button>
      </div>

      <TransactionFilters />
      <TransactionList onEdit={handleEdit} />

      <TransactionForm
        isOpen={showForm}
        onClose={handleClose}
        editTransaction={editingTransaction}
      />
    </div>
  );
}
