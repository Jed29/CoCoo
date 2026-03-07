'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, Play, Pause, RefreshCw } from 'lucide-react';
import { Button, Card, Modal, Input, Select } from '@/shared/components';
import { useRecurring } from '../hooks/useRecurring';
import { formatCurrency, formatDate } from '@/shared/utils';
import { RecurringTransaction } from '@/types';
import expenditureImg from '@/assets/images/expenditure.png';
import incomeImg from '@/assets/images/income.png';
import styles from '../styles/Recurring.module.css';

const frequencyLabels = {
  daily: 'Harian',
  weekly: 'Mingguan',
  monthly: 'Bulanan',
  yearly: 'Tahunan',
};

export function RecurringPage() {
  const { recurringTransactions, categories, wallets, createRecurring, editRecurring, removeRecurring } = useRecurring();

  const [showForm, setShowForm] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | null>(null);

  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    categoryId: '',
    walletId: '',
    description: '',
    frequency: 'monthly' as RecurringTransaction['frequency'],
    startDate: new Date().toISOString().split('T')[0],
  });

  const filteredCategories = categories.filter((c) => c.type === formData.type);

  const handleEdit = (recurring: RecurringTransaction) => {
    setEditingRecurring(recurring);
    setFormData({
      type: recurring.type,
      amount: recurring.amount.toString(),
      categoryId: recurring.categoryId,
      walletId: recurring.walletId,
      description: recurring.description,
      frequency: recurring.frequency,
      startDate: new Date(recurring.startDate).toISOString().split('T')[0],
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus transaksi berulang ini?')) {
      removeRecurring(id);
    }
  };

  const handleToggleActive = (recurring: RecurringTransaction) => {
    editRecurring(recurring.id, { isActive: !recurring.isActive });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startDate = new Date(formData.startDate);
    const data = {
      type: formData.type,
      amount: parseFloat(formData.amount),
      categoryId: formData.categoryId,
      walletId: formData.walletId,
      description: formData.description,
      frequency: formData.frequency,
      startDate,
      nextDueDate: startDate,
      isActive: true,
    };

    if (editingRecurring) {
      editRecurring(editingRecurring.id, data);
    } else {
      createRecurring(data);
    }
    handleClose();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingRecurring(null);
    setFormData({
      type: 'expense',
      amount: '',
      categoryId: '',
      walletId: wallets[0]?.id || '',
      description: '',
      frequency: 'monthly',
      startDate: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Transaksi Berulang</h1>
          <p className={styles.subtitle}>Kelola tagihan dan pemasukan rutin</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Tambah Transaksi Berulang
        </Button>
      </div>

      {recurringTransactions.length === 0 ? (
        <Card>
          <div className={styles.emptyState}>
            <RefreshCw className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>Belum ada transaksi berulang</p>
            <p className={styles.emptyDesc}>
              Tambahkan tagihan bulanan seperti listrik, internet, atau cicilan
            </p>
          </div>
        </Card>
      ) : (
        <div className={styles.list}>
          {recurringTransactions.map((recurring) => {
            const category = categories.find((c) => c.id === recurring.categoryId);
            const wallet = wallets.find((w) => w.id === recurring.walletId);
            const isIncome = recurring.type === 'income';

            return (
              <Card key={recurring.id} className={styles.recurringCard}>
                <div className={styles.cardContent}>
                  <div className={styles.cardLeft}>
                    <div
                      className={`${styles.statusDot} ${recurring.isActive ? styles.active : styles.inactive}`}
                    />
                    <div
                      className={styles.typeIcon}
                      style={{
                        backgroundColor: isIncome ? '#ecfdf5' : '#fef2f2',
                        color: isIncome ? '#10b981' : '#ef4444',
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </div>
                    <div className={styles.cardInfo}>
                      <p className={styles.cardTitle}>{recurring.description}</p>
                      <p className={styles.cardMeta}>
                        {category?.name} • {wallet?.name} • {frequencyLabels[recurring.frequency]}
                      </p>
                      <p className={styles.cardDate}>
                        Mulai: {formatDate(recurring.startDate)}
                      </p>
                    </div>
                  </div>
                  <div className={styles.cardRight}>
                    <p
                      className={styles.cardAmount}
                      style={{ color: isIncome ? '#10b981' : '#ef4444' }}
                    >
                      {isIncome ? '+' : '-'} {formatCurrency(recurring.amount)}
                    </p>
                    <div className={styles.cardActions}>
                      <button
                        onClick={() => handleToggleActive(recurring)}
                        className={styles.actionBtn}
                        title={recurring.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      >
                        {recurring.isActive ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => handleEdit(recurring)}
                        className={styles.actionBtn}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(recurring.id)}
                        className={`${styles.actionBtn} ${styles.danger}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingRecurring ? 'Edit Transaksi Berulang' : formData.type === 'expense' ? 'Tambah Pengeluaran Berulang' : 'Tambah Pemasukan Berulang'}
        size="md"
        headerImage={formData.type === 'expense' ? expenditureImg : incomeImg}
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Type Toggle */}
          <div className={styles.typeToggle}>
            <button
              type="button"
              className={`${styles.typeBtn} ${formData.type === 'expense' ? styles.activeExpense : ''}`}
              onClick={() => setFormData((prev) => ({ ...prev, type: 'expense', categoryId: '' }))}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              className={`${styles.typeBtn} ${formData.type === 'income' ? styles.activeIncome : ''}`}
              onClick={() => setFormData((prev) => ({ ...prev, type: 'income', categoryId: '' }))}
            >
              Pemasukan
            </button>
          </div>

          <Input
            label="Deskripsi"
            type="text"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Contoh: Tagihan Listrik"
            required
          />

          <Input
            label="Jumlah"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
            placeholder="0"
            required
          />

          <Select
            label="Kategori"
            value={formData.categoryId}
            onChange={(e) => setFormData((prev) => ({ ...prev, categoryId: e.target.value }))}
            options={[
              { value: '', label: 'Pilih kategori' },
              ...filteredCategories.map((c) => ({
                value: c.id,
                label: c.name,
              })),
            ]}
            required
          />

          <Select
            label="Rekening/Dompet"
            value={formData.walletId}
            onChange={(e) => setFormData((prev) => ({ ...prev, walletId: e.target.value }))}
            options={wallets.map((w) => ({
              value: w.id,
              label: w.name,
            }))}
            required
          />

          <Select
            label="Frekuensi"
            value={formData.frequency}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                frequency: e.target.value as RecurringTransaction['frequency'],
              }))
            }
            options={[
              { value: 'daily', label: 'Harian' },
              { value: 'weekly', label: 'Mingguan' },
              { value: 'monthly', label: 'Bulanan' },
              { value: 'yearly', label: 'Tahunan' },
            ]}
          />

          <Input
            label="Tanggal Mulai"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, startDate: e.target.value }))}
            required
          />

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Batal
            </Button>
            <Button type="submit">
              {editingRecurring ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
