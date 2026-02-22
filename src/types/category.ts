export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  parent_id: string | null;
  monthly_budget: number | null;
  sort_order: number;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryInput {
  name: string;
  icon?: string;
  color?: string;
  parent_id?: string;
  monthly_budget?: number;
}

export interface UpdateCategoryInput extends Partial<CreateCategoryInput> {
  id: string;
}

export const DEFAULT_CATEGORIES = [
  { name: 'Groceries', icon: 'shopping-cart', color: '#22c55e' },
  { name: 'Dining', icon: 'utensils', color: '#f97316' },
  { name: 'Transportation', icon: 'car', color: '#3b82f6' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#ec4899' },
  { name: 'Entertainment', icon: 'film', color: '#8b5cf6' },
  { name: 'Health', icon: 'heart-pulse', color: '#ef4444' },
  { name: 'Utilities', icon: 'zap', color: '#eab308' },
  { name: 'Other', icon: 'tag', color: '#6b7280' },
] as const;

export type DefaultCategoryName = (typeof DEFAULT_CATEGORIES)[number]['name'];

export function getDefaultCategoryColor(name: DefaultCategoryName): string {
  const category = DEFAULT_CATEGORIES.find(c => c.name === name);
  return category?.color || '#6b7280';
}

export function getDefaultCategoryIcon(name: DefaultCategoryName): string {
  const category = DEFAULT_CATEGORIES.find(c => c.name === name);
  return category?.icon || 'tag';
}
