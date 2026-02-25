'use client';

import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { Button, Card, Modal, Input, Select } from '@/shared/components';
import { useBudgets } from '../hooks/useBudgets';
import { formatCurrency, getMonthName, getCurrentMonthYear } from '@/shared/utils';
import { Budget } from '@/types';
import styles from '../styles/Budget.module.css';

export function BudgetPage() {
  const { budgets, categories, transactions, createBudget, editBudget, removeBudget } = useBudgets();
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const { month, year } = getCurrentMonthYear();
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const [formData, setFormData] = useState({
    categoryId: '',
    amount: '',
    month: month,
    year: year,
  });

  // Calculate spent for each budget
  const budgetsWithSpent = useMemo(() => {
    return budgets
      .filter((b) => b.month === month && b.year === year)
      .map((budget) => {
        const spent = transactions
          .filter((t) => {
            const date = new Date(t.date);
            return (
              t.type === 'expense' &&
              t.categoryId === budget.categoryId &&
              date.getMonth() === budget.month &&
              date.getFullYear() === budget.year
            );
          })
          .reduce((sum, t) => sum + t.amount, 0);

        const category = categories.find((c) => c.id === budget.categoryId);
        const percentage = (spent / budget.amount) * 100;

        return {
          ...budget,
          spent,
          percentage,
          categoryName: category?.name || 'Unknown',
          categoryColor: category?.color || '#6b7280',
        };
      });
  }, [budgets, transactions, categories, month, year]);

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      categoryId: budget.categoryId,
      amount: budget.amount.toString(),
      month: budget.month,
      year: budget.year,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus budget ini?')) {
      removeBudget(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      categoryId: formData.categoryId,
      amount: parseFloat(formData.amount),
      month: formData.month,
      year: formData.year,
    };

    if (editingBudget) {
      editBudget(editingBudget.id, data);
    } else {
      createBudget(data);
    }
    handleClose();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingBudget(null);
    setFormData({
      categoryId: '',
      amount: '',
      month: month,
      year: year,
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Budget</h1>
          <p className={styles.subtitle}>
            {getMonthName(month)} {year}
          </p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Tambah Budget
        </Button>
      </div>

      {budgetsWithSpent.length === 0 ? (
        <Card>
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Belum ada budget</p>
            <p className={styles.emptyDesc}>
              Buat budget untuk mengontrol pengeluaran Anda
            </p>
          </div>
        </Card>
      ) : (
        <div className={styles.grid}>
          {budgetsWithSpent.map((budget) => {
            const isOver = budget.percentage >= 100;
            const isWarning = budget.percentage >= 80 && budget.percentage < 100;

            return (
              <Card key={budget.id} className={styles.budgetCard}>
                <div className={styles.budgetHeader}>
                  <div className={styles.budgetLeft}>
                    <div
                      className={styles.budgetIcon}
                      style={{ backgroundColor: budget.categoryColor + '20', color: budget.categoryColor }}
                    >
                      {budget.categoryName.charAt(0)}
                    </div>
                    <div>
                      <p className={styles.budgetName}>{budget.categoryName}</p>
                      <p className={styles.budgetLimit}>
                        Limit: {formatCurrency(budget.amount)}
                      </p>
                    </div>
                  </div>
                  <div className={styles.budgetActions}>
                    <button onClick={() => handleEdit(budget)} className={styles.actionBtn}>
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(budget.id)} className={`${styles.actionBtn} ${styles.danger}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className={styles.progressWrapper}>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{
                        width: `${Math.min(budget.percentage, 100)}%`,
                        backgroundColor: isOver ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981',
                      }}
                    />
                  </div>
                  <div className={styles.progressInfo}>
                    <span>{formatCurrency(budget.spent)}</span>
                    <span
                      className={styles.percentage}
                      style={{ color: isOver ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981' }}
                    >
                      {budget.percentage.toFixed(0)}%
                    </span>
                  </div>
                </div>

                {(isOver || isWarning) && (
                  <div className={`${styles.alert} ${isOver ? styles.alertDanger : styles.alertWarning}`}>
                    <AlertTriangle className="w-4 h-4" />
                    <span>
                      {isOver ? 'Budget sudah terlampaui!' : 'Hampir mencapai limit budget'}
                    </span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingBudget ? 'Edit Budget' : 'Tambah Budget'}
        size="sm"
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          <Select
            label="Kategori"
            value={formData.categoryId}
            onChange={(e) => setFormData((prev) => ({ ...prev, categoryId: e.target.value }))}
            options={[
              { value: '', label: 'Pilih kategori' },
              ...expenseCategories.map((c) => ({
                value: c.id,
                label: c.name,
              })),
            ]}
            required
          />

          <Input
            label="Jumlah Budget"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
            placeholder="0"
            required
          />

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Batal
            </Button>
            <Button type="submit">
              {editingBudget ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
