'use client';

import { Bell, Search, Menu } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import styles from '@/shared/styles/Header.module.css';

export function Header() {
  const { currentUser, budgets, transactions, categories, toggleSidebar } = useStore();
  const [showNotifications, setShowNotifications] = useState(false);

  // Calculate budget alerts
  const now = new Date();
  const budgetAlerts = budgets.map((budget) => {
    const monthTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return (
        t.type === 'expense' &&
        t.categoryId === budget.categoryId &&
        date.getMonth() === budget.month &&
        date.getFullYear() === budget.year
      );
    });
    const spent = monthTransactions.reduce((sum, t) => sum + t.amount, 0);
    const percentage = (spent / budget.amount) * 100;
    const category = categories.find((c) => c.id === budget.categoryId);

    return {
      ...budget,
      categoryName: category?.name || 'Unknown',
      spent,
      percentage,
    };
  }).filter((b) => b.percentage >= 80 && b.month === now.getMonth() && b.year === now.getFullYear());

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Mobile menu button */}
        <button onClick={toggleSidebar} className={styles.menuBtn}>
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className={styles.searchWrapper}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Cari transaksi..."
            className={styles.searchInput}
          />
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          {/* Notifications */}
          <div className={styles.notifWrapper}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={styles.notifBtn}
            >
              <Bell className="w-5 h-5" />
              {budgetAlerts.length > 0 && <span className={styles.notifDot} />}
            </button>

            {showNotifications && (
              <div className={styles.notifDropdown}>
                <div className={styles.notifHeader}>
                  <h3>Notifikasi</h3>
                </div>
                <div className={styles.notifList}>
                  {budgetAlerts.length === 0 ? (
                    <div className={styles.notifEmpty}>
                      Tidak ada notifikasi
                    </div>
                  ) : (
                    budgetAlerts.map((alert) => (
                      <div key={alert.id} className={styles.notifItem}>
                        <p className={styles.notifTitle}>
                          ⚠️ Budget {alert.categoryName}
                        </p>
                        <p className={styles.notifDesc}>
                          {alert.percentage >= 100
                            ? `Sudah melebihi budget (${alert.percentage.toFixed(0)}%)`
                            : `Hampir mencapai limit (${alert.percentage.toFixed(0)}%)`}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar */}
          {currentUser && (
            <div className={styles.avatar}>
              {currentUser.name.charAt(0)}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
