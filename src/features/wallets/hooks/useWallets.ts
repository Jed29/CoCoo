'use client';

import { useCallback } from 'react';
import { useStore } from '@/store/useStore';
import {
  createWallet as apiCreate,
  updateWallet as apiUpdate,
  deleteWallet as apiDelete,
  WalletPayload,
} from '../services/walletService';

export function useWallets() {
  const { wallets, addWallet, updateWallet, deleteWallet } = useStore();

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0);

  const createWallet = useCallback(async (payload: WalletPayload) => {
    const res = await apiCreate(payload);
    if (res.success && res.data) {
      addWallet(res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [addWallet]);

  const editWallet = useCallback(async (id: string, payload: Partial<WalletPayload>) => {
    const res = await apiUpdate(id, payload);
    if (res.success && res.data) {
      updateWallet(id, res.data);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [updateWallet]);

  const removeWallet = useCallback(async (id: string) => {
    const res = await apiDelete(id);
    if (res.success) {
      deleteWallet(id);
      return { success: true };
    }
    return { success: false, message: res.message };
  }, [deleteWallet]);

  return { wallets, totalBalance, createWallet, editWallet, removeWallet };
}
