import api from '@/lib/api';

export type QuestItemType = 'transaction_count' | 'income_expense_diff' | 'total_income' | 'total_expense';

export interface QuestItem {
  id: string;
  name: string;
  description: string;
  type: QuestItemType;
  targetValue: number;
  currentValue: number;
  percentage: number;
  isCompleted: boolean;
}

export interface Quest {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  daysLeft: number;
  isRecurring: boolean;
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
  items: QuestItem[];
}

export interface QuestsResponse {
  success: boolean;
  data: Quest[];
}

export async function fetchActiveQuests(): Promise<Quest[]> {
  const res = await api.get<QuestsResponse>('/quests');
  return res.data ?? [];
}
