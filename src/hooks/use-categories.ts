'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Category } from '@/types/category';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const createCategory = useCallback(
    async (category: {
      name: string;
      icon?: string;
      color?: string;
      monthly_budget?: number;
    }) => {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          ...category,
          icon: category.icon || 'tag',
          color: category.color || '#6b7280',
        })
        .select()
        .single();

      if (error) throw error;
      setCategories(prev => [...prev, data]);
      return data;
    },
    [supabase]
  );

  const updateCategory = useCallback(
    async (id: string, updates: Partial<Category>) => {
      const { data, error } = await supabase
        .from('categories')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setCategories(prev =>
        prev.map(cat => (cat.id === id ? data : cat))
      );
      return data;
    },
    [supabase]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('categories').delete().eq('id', id);

      if (error) throw error;
      setCategories(prev => prev.filter(cat => cat.id !== id));
    },
    [supabase]
  );

  const seedDefaultCategories = useCallback(async () => {
    const { data, error } = await supabase.rpc('seed_default_categories');

    if (error) {
      const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });

      if (categories && categories.length > 0) {
        setCategories(categories);
        return;
      }
      throw error;
    }

    await fetchCategories();
  }, [supabase, fetchCategories]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories,
    loading,
    error,
    refresh: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    seedDefaultCategories,
  };
}
