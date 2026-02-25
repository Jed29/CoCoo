'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, Card, CardHeader, Modal, Input, Select } from '@/shared/components';
import { useCategories } from '../hooks/useCategories';
import { availableColors } from '../services/categoryService';
import { Category } from '@/types';
import styles from '../styles/Categories.module.css';

export function CategoriesPage() {
  const { incomeCategories, expenseCategories, createCategory, editCategory, removeCategory } = useCategories();
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');

  const [formData, setFormData] = useState({
    name: '',
    icon: 'Tag',
    color: availableColors[0],
    type: 'expense' as 'income' | 'expense',
  });

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      icon: category.icon,
      color: category.color,
      type: category.type,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus kategori ini?')) {
      removeCategory(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      editCategory(editingCategory.id, formData);
    } else {
      createCategory(formData);
    }
    handleClose();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingCategory(null);
    setFormData({
      name: '',
      icon: 'Tag',
      color: availableColors[0],
      type: activeTab,
    });
  };

  const displayCategories = activeTab === 'expense' ? expenseCategories : incomeCategories;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Kategori</h1>
          <p className={styles.subtitle}>Kelola kategori transaksi</p>
        </div>
        <Button onClick={() => {
          setFormData((prev) => ({ ...prev, type: activeTab }));
          setShowForm(true);
        }}>
          <Plus className="w-4 h-4" />
          Tambah Kategori
        </Button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'expense' ? styles.active : ''}`}
          onClick={() => setActiveTab('expense')}
        >
          Pengeluaran ({expenseCategories.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'income' ? styles.active : ''}`}
          onClick={() => setActiveTab('income')}
        >
          Pemasukan ({incomeCategories.length})
        </button>
      </div>

      {/* Category Grid */}
      <div className={styles.grid}>
        {displayCategories.map((category) => (
          <Card key={category.id} className={styles.categoryCard}>
            <div className={styles.categoryContent}>
              <div
                className={styles.categoryIcon}
                style={{ backgroundColor: category.color + '20', color: category.color }}
              >
                <span>{category.name.charAt(0)}</span>
              </div>
              <div className={styles.categoryInfo}>
                <p className={styles.categoryName}>{category.name}</p>
                <p className={styles.categoryType}>
                  {category.isDefault ? 'Default' : 'Custom'}
                </p>
              </div>
              {!category.isDefault && (
                <div className={styles.categoryActions}>
                  <button onClick={() => handleEdit(category)} className={styles.actionBtn}>
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(category.id)} className={`${styles.actionBtn} ${styles.danger}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
        size="sm"
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Nama Kategori"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Contoh: Makanan"
            required
          />

          <Select
            label="Tipe"
            value={formData.type}
            onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value as 'income' | 'expense' }))}
            options={[
              { value: 'expense', label: 'Pengeluaran' },
              { value: 'income', label: 'Pemasukan' },
            ]}
          />

          <div>
            <label className={styles.label}>Warna</label>
            <div className={styles.colorPicker}>
              {availableColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`${styles.colorOption} ${formData.color === color ? styles.selected : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData((prev) => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Batal
            </Button>
            <Button type="submit">
              {editingCategory ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
