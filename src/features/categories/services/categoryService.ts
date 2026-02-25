import api from '@/lib/api';
import { Category } from '@/types';

export interface CategoryPayload {
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
}

export interface CategoryResponse {
  success: boolean;
  data?: Category;
  message?: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await api.get<{ success: boolean; data: Category[] }>('/categories');
  return res.data ?? [];
}

export async function createCategory(payload: CategoryPayload): Promise<CategoryResponse> {
  const res = await api.post<{ success: boolean; data: Category; message?: string }>('/categories', payload);
  return { success: res.success, data: res.data, message: res.message };
}

export async function updateCategory(id: string, payload: Partial<CategoryPayload>): Promise<CategoryResponse> {
  const res = await api.put<{ success: boolean; data: Category; message?: string }>(`/categories/${id}`, payload);
  return { success: res.success, data: res.data, message: res.message };
}

export async function deleteCategory(id: string): Promise<CategoryResponse> {
  const res = await api.delete<{ success: boolean; message: string }>(`/categories/${id}`);
  return { success: res.success, message: res.message };
}

// Available icons (untuk form UI)
export const availableIcons = [
  'Utensils', 'Car', 'ShoppingBag', 'Receipt', 'Heart', 'Gamepad2',
  'GraduationCap', 'Home', 'Plane', 'Gift', 'Coffee', 'Music',
  'Book', 'Smartphone', 'Tv', 'Shirt', 'Baby', 'Dog',
  'Banknote', 'TrendingUp', 'Briefcase', 'Building', 'Store', 'Plus',
];

// Available colors (untuk form UI)
export const availableColors = [
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
];
