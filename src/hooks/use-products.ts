'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Product, CreateProductInput, UpdateProductInput } from '@/types/product';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const limit = 50;

  const fetchProducts = useCallback(async (isLoadMore = false, currentPage = 1) => {
    try {
      if (!isLoadMore) {
        setLoading(true);
      }
      setError(null);

      const offset = (currentPage - 1) * limit;
      const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString()
      });
      if (search) params.set('search', search);

      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch products');
      }

      if (isLoadMore) {
        setProducts(prev => [...prev, ...data.data]);
      } else {
        setProducts(data.data || []);
      }
      
      setHasMore(data.data?.length === limit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      if (!isLoadMore) {
        setLoading(false);
      }
    }
  }, [search]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(p => {
        const nextPage = p + 1;
        fetchProducts(true, nextPage);
        return nextPage;
      });
    }
  }, [loading, hasMore, fetchProducts]);

  const createProduct = useCallback(async (product: CreateProductInput) => {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to create');
    setProducts(prev => [result.data, ...prev]);
    return result.data;
  }, []);

  const updateProduct = useCallback(async (id: string, updates: UpdateProductInput) => {
    const response = await fetch('/api/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updates, id })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to update');
    setProducts(prev => prev.map(p => p.id === id ? result.data : p));
    return result.data;
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    const response = await fetch(`/api/products?id=${id}`, {
      method: 'DELETE',
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to delete');
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const bulkDelete = useCallback(async (ids: string[]) => {
    const response = await fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, action: 'bulk_delete' })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to bulk delete');
    
    const idSet = new Set(ids);
    setProducts(prev => prev.filter(p => !idSet.has(p.id)));
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const response = await fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action: 'toggle_favorite' })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to toggle favorite');
    setProducts(prev => prev.map(p => p.id === id ? result.data : p));
    return result.data;
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      setPage(1);
      fetchProducts(false, 1);
    }, 300);

    return () => clearTimeout(debounce);
  }, [search, fetchProducts]);

  return {
    products,
    loading,
    error,
    search,
    setSearch,
    hasMore,
    loadMore,
    refresh: () => fetchProducts(false, 1),
    createProduct,
    updateProduct,
    deleteProduct,
    bulkDelete,
    toggleFavorite,
  };
}
