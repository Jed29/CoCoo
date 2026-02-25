'use client';

import { Search, Filter, X, Download } from 'lucide-react';
import { Button, Select } from '@/shared/components';
import { useTransactions } from '../hooks/useTransactions';
import { exportToCSV } from '../services/transactionService';
import styles from '../styles/Transactions.module.css';

export function TransactionFilters() {
  const {
    transactions,
    allTransactions,
    categories,
    wallets,
    filters,
    setFilters,
    clearFilters,
  } = useTransactions();

  const hasFilters = Object.values(filters).some((v) => v !== undefined && v !== '');

  const handleExport = () => {
    const csv = exportToCSV(transactions);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transaksi-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.filtersContainer}>
      <div className={styles.filtersRow}>
        {/* Search */}
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Cari transaksi..."
            className={styles.searchInput}
            value={filters.searchQuery || ''}
            onChange={(e) =>
              setFilters({ ...filters, searchQuery: e.target.value || undefined })
            }
          />
        </div>

        {/* Type Filter */}
        <Select
          options={[
            { value: '', label: 'Semua Tipe' },
            { value: 'income', label: 'Pemasukan' },
            { value: 'expense', label: 'Pengeluaran' },
          ]}
          value={filters.type || ''}
          onChange={(e) =>
            setFilters({
              ...filters,
              type: (e.target.value as 'income' | 'expense') || undefined,
            })
          }
        />

        {/* Category Filter */}
        <Select
          options={[
            { value: '', label: 'Semua Kategori' },
            ...categories.map((c) => ({
              value: c.id,
              label: c.name,
            })),
          ]}
          value={filters.categoryId || ''}
          onChange={(e) =>
            setFilters({ ...filters, categoryId: e.target.value || undefined })
          }
        />

        {/* Wallet Filter */}
        <Select
          options={[
            { value: '', label: 'Semua Rekening' },
            ...wallets.map((w) => ({
              value: w.id,
              label: w.name,
            })),
          ]}
          value={filters.walletId || ''}
          onChange={(e) =>
            setFilters({ ...filters, walletId: e.target.value || undefined })
          }
        />
      </div>

      <div className={styles.filtersRow}>
        {/* Date Range */}
        <div className={styles.dateRange}>
          <input
            type="date"
            className={styles.dateInput}
            value={
              filters.startDate
                ? new Date(filters.startDate).toISOString().split('T')[0]
                : ''
            }
            onChange={(e) =>
              setFilters({
                ...filters,
                startDate: e.target.value ? new Date(e.target.value) : undefined,
              })
            }
          />
          <span>sampai</span>
          <input
            type="date"
            className={styles.dateInput}
            value={
              filters.endDate
                ? new Date(filters.endDate).toISOString().split('T')[0]
                : ''
            }
            onChange={(e) =>
              setFilters({
                ...filters,
                endDate: e.target.value ? new Date(e.target.value) : undefined,
              })
            }
          />
        </div>

        {/* Actions */}
        <div className={styles.filterActions}>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-4 h-4" />
              Reset Filter
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Results count */}
      <div className={styles.resultsCount}>
        Menampilkan {transactions.length} dari {allTransactions.length} transaksi
      </div>
    </div>
  );
}
