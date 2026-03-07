'use client';

import { useState, useEffect } from 'react';
import { Calendar, FileText, Tag, Wallet } from 'lucide-react';
import { Button, Input, Select, Textarea, Modal } from '@/shared/components';
import { useTransactions } from '../hooks/useTransactions';
import { Transaction } from '@/types';
import expenditureImg from '@/assets/images/expenditure.png';
import incomeImg from '@/assets/images/income.png';
import styles from '../styles/Transactions.module.css';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  editTransaction?: Transaction | null;
}

export function TransactionForm({ isOpen, onClose, editTransaction }: TransactionFormProps) {
  const { categories, wallets, currentUser, createTransaction, editTransaction: updateTx } = useTransactions();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    categoryId: '',
    walletId: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    if (editTransaction) {
      setFormData({
        type: editTransaction.type,
        amount: editTransaction.amount.toString(),
        categoryId: editTransaction.categoryId,
        walletId: editTransaction.walletId,
        description: editTransaction.description,
        date: new Date(editTransaction.date).toISOString().split('T')[0],
        notes: editTransaction.notes || '',
      });
    } else {
      // Reset form
      setFormData({
        type: 'expense',
        amount: '',
        categoryId: '',
        walletId: wallets[0]?.id || '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
    }
  }, [editTransaction, wallets]);

  const filteredCategories = categories.filter((c) => c.type === formData.type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const transactionData = {
        type: formData.type,
        amount: parseFloat(formData.amount),
        categoryId: formData.categoryId,
        walletId: formData.walletId,
        description: formData.description,
        date: new Date(formData.date),
        notes: formData.notes || undefined,
        createdBy: currentUser?.id || 'user-1',
      };

      if (editTransaction) {
        await updateTx(editTransaction.id, transactionData);
      } else {
        await createTransaction(transactionData);
      }

      onClose();
    } catch (err) {
      setError('Terjadi kesalahan, coba lagi');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Reset category when type changes
      ...(name === 'type' ? { categoryId: '' } : {}),
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editTransaction ? 'Edit Transaksi' : formData.type === 'expense' ? 'Tambah Pengeluaran' : 'Tambah Pemasukan'}
      size="md"
      headerImage={formData.type === 'expense' ? expenditureImg : incomeImg}
    >
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        {/* Transaction Type Toggle */}
        <div className={styles.typeToggle}>
          <button
            type="button"
            className={`${styles.typeBtn} ${formData.type === 'expense' ? styles.active : ''} ${styles.expense}`}
            onClick={() => setFormData((prev) => ({ ...prev, type: 'expense', categoryId: '' }))}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            className={`${styles.typeBtn} ${formData.type === 'income' ? styles.active : ''} ${styles.income}`}
            onClick={() => setFormData((prev) => ({ ...prev, type: 'income', categoryId: '' }))}
          >
            Pemasukan
          </button>
        </div>

        {/* Amount */}
        <Input
          label="Jumlah"
          type="number"
          name="amount"
          placeholder="0"
          value={formData.amount}
          onChange={handleChange}
          icon={<span className="text-sm font-semibold text-gray-400">Rp</span>}
          required
        />

        {/* Category */}
        <Select
          label="Kategori"
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          options={[
            { value: '', label: 'Pilih kategori' },
            ...filteredCategories.map((c) => ({
              value: c.id,
              label: c.name,
            })),
          ]}
          required
        />

        {/* Wallet */}
        <Select
          label="Rekening/Dompet"
          name="walletId"
          value={formData.walletId}
          onChange={handleChange}
          options={wallets.map((w) => ({
            value: w.id,
            label: w.name,
          }))}
          required
        />

        {/* Description */}
        <Input
          label="Deskripsi"
          type="text"
          name="description"
          placeholder="Contoh: Belanja bulanan"
          value={formData.description}
          onChange={handleChange}
          icon={<FileText className="w-4 h-4" />}
          required
        />

        {/* Date */}
        <Input
          label="Tanggal"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          icon={<Calendar className="w-4 h-4" />}
          required
        />

        {/* Notes */}
        <Textarea
          label="Catatan (opsional)"
          name="notes"
          placeholder="Tambahkan catatan..."
          value={formData.notes}
          onChange={handleChange}
        />

        {/* Actions */}
        <div className={styles.formActions}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Menyimpan...' : editTransaction ? 'Simpan' : 'Tambah'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
