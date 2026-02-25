'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, Wallet, Building2, Smartphone, CreditCard } from 'lucide-react';
import { Button, Card, Modal, Input, Select } from '@/shared/components';
import { useWallets } from '../hooks/useWallets';
import { formatCurrency } from '@/shared/utils';
import { Wallet as WalletType } from '@/types';
import styles from '../styles/Wallets.module.css';

const walletIcons = {
  cash: Wallet,
  bank: Building2,
  'e-wallet': Smartphone,
  'credit-card': CreditCard,
};

const walletTypeLabels = {
  cash: 'Tunai',
  bank: 'Bank',
  'e-wallet': 'E-Wallet',
  'credit-card': 'Kartu Kredit',
};

const availableColors = [
  '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B',
  '#EF4444', '#06B6D4', '#84CC16', '#6366F1', '#F97316',
];

export function WalletsPage() {
  const { wallets, createWallet, editWallet, removeWallet } = useWallets();
  const [showForm, setShowForm] = useState(false);
  const [editingWallet, setEditingWallet] = useState<WalletType | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'cash' as WalletType['type'],
    balance: '',
    color: availableColors[0],
  });

  const totalBalance = wallets.reduce((sum: number, w: WalletType) => sum + w.balance, 0);

  const handleEdit = (wallet: WalletType) => {
    setEditingWallet(wallet);
    setFormData({
      name: wallet.name,
      type: wallet.type,
      balance: wallet.balance.toString(),
      color: wallet.color,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus rekening ini?')) {
      removeWallet(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: formData.name,
      type: formData.type,
      balance: parseFloat(formData.balance) || 0,
      icon: formData.type === 'cash' ? 'Wallet' : formData.type === 'bank' ? 'Building2' : 'Smartphone',
      color: formData.color,
      isDefault: false,
    };

    if (editingWallet) {
      editWallet(editingWallet.id, data);
    } else {
      createWallet(data);
    }
    handleClose();
  };

  const handleClose = () => {
    setShowForm(false);
    setEditingWallet(null);
    setFormData({
      name: '',
      type: 'cash',
      balance: '',
      color: availableColors[0],
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Rekening & Dompet</h1>
          <p className={styles.subtitle}>Kelola semua rekening dan dompet Anda</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Tambah Rekening
        </Button>
      </div>

      {/* Total Balance Card */}
      <Card className={styles.totalCard}>
        <div className={styles.totalContent}>
          <div>
            <p className={styles.totalLabel}>Total Saldo</p>
            <p className={styles.totalValue}>{formatCurrency(totalBalance)}</p>
          </div>
          <div className={styles.totalIcon}>
            <Wallet className="w-8 h-8" />
          </div>
        </div>
      </Card>

      {/* Wallet Grid */}
      <div className={styles.grid}>
        {wallets.map((wallet) => {
          const Icon = walletIcons[wallet.type];

          return (
            <Card key={wallet.id} className={styles.walletCard}>
              <div className={styles.walletHeader}>
                <div
                  className={styles.walletIcon}
                  style={{ backgroundColor: wallet.color + '20', color: wallet.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className={styles.walletActions}>
                  <button onClick={() => handleEdit(wallet)} className={styles.actionBtn}>
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {!wallet.isDefault && (
                    <button
                      onClick={() => handleDelete(wallet.id)}
                      className={`${styles.actionBtn} ${styles.danger}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className={styles.walletInfo}>
                <p className={styles.walletName}>{wallet.name}</p>
                <p className={styles.walletType}>{walletTypeLabels[wallet.type]}</p>
              </div>
              <p
                className={styles.walletBalance}
                style={{ color: wallet.balance >= 0 ? '#10b981' : '#ef4444' }}
              >
                {formatCurrency(wallet.balance)}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleClose}
        title={editingWallet ? 'Edit Rekening' : 'Tambah Rekening'}
        size="sm"
      >
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Nama Rekening"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Contoh: BCA, GoPay"
            required
          />

          <Select
            label="Tipe"
            value={formData.type}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, type: e.target.value as WalletType['type'] }))
            }
            options={[
              { value: 'cash', label: 'Tunai' },
              { value: 'bank', label: 'Bank' },
              { value: 'e-wallet', label: 'E-Wallet' },
              { value: 'credit-card', label: 'Kartu Kredit' },
            ]}
          />

          <Input
            label="Saldo Awal"
            type="number"
            value={formData.balance}
            onChange={(e) => setFormData((prev) => ({ ...prev, balance: e.target.value }))}
            placeholder="0"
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
              {editingWallet ? 'Simpan' : 'Tambah'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
