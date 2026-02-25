import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  User,
  Category,
  Wallet,
  Transaction,
  Budget,
  RecurringTransaction,
} from '@/types';

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;

  // Data
  categories: Category[];
  wallets: Wallet[];
  transactions: Transaction[];
  budgets: Budget[];
  recurringTransactions: RecurringTransaction[];

  // UI State
  sidebarOpen: boolean;

  // Auth Actions
  setCurrentUser: (user: User | null) => void;
  logout: () => void;

  // Bulk Setter Actions (dari API)
  setCategories: (categories: Category[]) => void;
  setWallets: (wallets: Wallet[]) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setBudgets: (budgets: Budget[]) => void;
  setRecurringTransactions: (recurring: RecurringTransaction[]) => void;

  // Category Actions
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Wallet Actions
  addWallet: (wallet: Wallet) => void;
  updateWallet: (id: string, wallet: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;

  // Transaction Actions
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Budget Actions
  addBudget: (budget: Budget) => void;
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // Recurring Transaction Actions
  addRecurringTransaction: (recurring: RecurringTransaction) => void;
  updateRecurringTransaction: (id: string, recurring: Partial<RecurringTransaction>) => void;
  deleteRecurringTransaction: (id: string) => void;

  // UI Actions
  toggleSidebar: () => void;

  // Computed/Helpers
  getTransactionsByMonth: (month: number, year: number) => Transaction[];
  getCategoryById: (id: string) => Category | undefined;
  getWalletById: (id: string) => Wallet | undefined;
  getTotalBalance: () => number;
  getMonthlyIncome: (month: number, year: number) => number;
  getMonthlyExpense: (month: number, year: number) => number;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial State
      currentUser: null,
      isAuthenticated: false,
      categories: [],
      wallets: [],
      transactions: [],
      budgets: [],
      recurringTransactions: [],
      sidebarOpen: true,

      // Auth Actions
      setCurrentUser: (user) => {
        set({ currentUser: user, isAuthenticated: !!user });
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-token');
        }
        set({
          currentUser: null,
          isAuthenticated: false,
          categories: [],
          wallets: [],
          transactions: [],
          budgets: [],
          recurringTransactions: [],
        });
      },

      // Bulk Setters
      setCategories: (categories) => set({ categories }),
      setWallets: (wallets) => set({ wallets }),
      setTransactions: (transactions) => set({ transactions }),
      setBudgets: (budgets) => set({ budgets }),
      setRecurringTransactions: (recurringTransactions) => set({ recurringTransactions }),

      // Category Actions
      addCategory: (category) => {
        set((state) => ({ categories: [...state.categories, category] }));
      },
      updateCategory: (id, category) => {
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? { ...c, ...category } : c)),
        }));
      },
      deleteCategory: (id) => {
        set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }));
      },

      // Wallet Actions
      addWallet: (wallet) => {
        set((state) => ({ wallets: [...state.wallets, wallet] }));
      },
      updateWallet: (id, wallet) => {
        set((state) => ({
          wallets: state.wallets.map((w) => (w.id === id ? { ...w, ...wallet } : w)),
        }));
      },
      deleteWallet: (id) => {
        set((state) => ({ wallets: state.wallets.filter((w) => w.id !== id) }));
      },

      // Transaction Actions
      addTransaction: (transaction) => {
        set((state) => ({ transactions: [transaction, ...state.transactions] }));
      },
      updateTransaction: (id, transaction) => {
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...transaction } : t
          ),
        }));
      },
      deleteTransaction: (id) => {
        set((state) => ({ transactions: state.transactions.filter((t) => t.id !== id) }));
      },

      // Budget Actions
      addBudget: (budget) => {
        set((state) => ({ budgets: [...state.budgets, budget] }));
      },
      updateBudget: (id, budget) => {
        set((state) => ({
          budgets: state.budgets.map((b) => (b.id === id ? { ...b, ...budget } : b)),
        }));
      },
      deleteBudget: (id) => {
        set((state) => ({ budgets: state.budgets.filter((b) => b.id !== id) }));
      },

      // Recurring Actions
      addRecurringTransaction: (recurring) => {
        set((state) => ({
          recurringTransactions: [...state.recurringTransactions, recurring],
        }));
      },
      updateRecurringTransaction: (id, recurring) => {
        set((state) => ({
          recurringTransactions: state.recurringTransactions.map((r) =>
            r.id === id ? { ...r, ...recurring } : r
          ),
        }));
      },
      deleteRecurringTransaction: (id) => {
        set((state) => ({
          recurringTransactions: state.recurringTransactions.filter((r) => r.id !== id),
        }));
      },

      // UI Actions
      toggleSidebar: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      // Helpers
      getTransactionsByMonth: (month, year) => {
        return get().transactions.filter((t) => {
          const date = new Date(t.date);
          return date.getMonth() === month && date.getFullYear() === year;
        });
      },
      getCategoryById: (id) => get().categories.find((c) => c.id === id),
      getWalletById: (id) => get().wallets.find((w) => w.id === id),
      getTotalBalance: () => get().wallets.reduce((total, w) => total + w.balance, 0),
      getMonthlyIncome: (month, year) =>
        get()
          .getTransactionsByMonth(month, year)
          .filter((t) => t.type === 'income')
          .reduce((total, t) => total + t.amount, 0),
      getMonthlyExpense: (month, year) =>
        get()
          .getTransactionsByMonth(month, year)
          .filter((t) => t.type === 'expense')
          .reduce((total, t) => total + t.amount, 0),
    }),
    {
      name: 'keuangan-keluarga-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
