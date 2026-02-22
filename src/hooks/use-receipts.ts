'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Receipt } from '@/types/receipt';

export interface FilterOptions {
  startDate?: string;
  endDate?: string;
  minAmount?: string;
  maxAmount?: string;
  storeName?: string;
}

export function useReceipts() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchReceipts = useCallback(async (filters?: FilterOptions) => {
    try {
      setLoading(true);
      setError(null);

      // Build query string
      const params = new URLSearchParams();
      if (filters?.startDate) params.append('startDate', filters.startDate);
      if (filters?.endDate) params.append('endDate', filters.endDate);
      if (filters?.minAmount) params.append('minAmount', filters.minAmount);
      if (filters?.maxAmount) params.append('maxAmount', filters.maxAmount);
      if (filters?.storeName) params.append('storeName', filters.storeName);

      const queryString = params.toString() ? `?${params.toString()}` : '';
      
      const res = await fetch(`/api/receipts${queryString}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch receipts');
      }

      setReceipts(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch receipts');
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const deleteReceipt = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('receipts')
      .delete()
      .eq('id', id);

    if (error) throw error;
    setReceipts(prev => prev.filter(r => r.id !== id));
  }, [supabase]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  return {
    receipts,
    loading,
    error,
    refresh: fetchReceipts,
    deleteReceipt,
  };
}
