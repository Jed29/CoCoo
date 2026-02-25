'use client';

import { Bell, Search, Plus } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/store/useStore';

export function Header() {
  const { currentUser, budgets, transactions, categories } = useStore();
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
    <>
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Search */}
          <div className="hidden md:flex items-center flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari transaksi..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Add Transaction Button */}
            <button
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Tambah Transaksi</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5 text-gray-600" />
                {budgetAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <div className="p-3 border-b">
                    <h3 className="font-semibold text-gray-900">Notifikasi</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {budgetAlerts.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        Tidak ada notifikasi
                      </div>
                    ) : (
                      budgetAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className="p-3 hover:bg-gray-50 border-b last:border-b-0"
                        >
                          <p className="text-sm font-medium text-gray-900">
                            ⚠️ Budget {alert.categoryName}
                          </p>
                          <p className="text-sm text-gray-500">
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
              <div className="w-9 h-9 bg-emerald-500 rounded-full flex items-center justify-center text-white font-semibold">
                {currentUser.name.charAt(0)}
              </div>
            )}
          </div>
        </div>
      </header>

    </>
  );
}
