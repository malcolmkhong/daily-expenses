'use client';

import { useState, useEffect } from 'react';
import { Plus, Search } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ProductsTable } from '@/components/products/products-table';
import { ProductForm } from '@/components/products/product-form';
import { Category } from '@/types/category';
import { createClient } from '@/lib/supabase/client';
import { Product, CreateProductInput, UpdateProductInput } from '@/types/product';

export default function ProductsPage() {
  const {
    products,
    loading,
    error,
    search,
    setSearch,
    hasMore,
    loadMore,
    createProduct,
    updateProduct,
    deleteProduct,
    bulkDelete,
    toggleFavorite,
  } = useProducts();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (!error && data) {
        setCategories(data);
      }
    };
    fetchCategories();
  }, []);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (data: CreateProductInput | UpdateProductInput) => {
    try {
      setIsSubmitting(true);
      if ('id' in data) {
        await updateProduct(data.id, data as UpdateProductInput);
      } else {
        await createProduct(data as CreateProductInput);
      }
      setIsDialogOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error('Failed to save product:', err);
      // Optional: Add a toast notification here
    } finally {
      setIsSubmitting(false);
    }
  };

  const favoriteProducts = products.filter(p => p.is_favorite);
  const regularProducts = products.filter(p => !p.is_favorite);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={handleOpenCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products by name or barcode..."
          className="pl-10 max-w-md"
        />
      </div>

      {error && (
        <div className="p-4 mb-6 text-red-600 bg-red-50 rounded-lg">
          {error}
        </div>
      )}

      {favoriteProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Favorites</h2>
          <ProductsTable
            products={favoriteProducts}
            onToggleFavorite={toggleFavorite}
            onEdit={handleOpenEdit}
            onDelete={deleteProduct}
            onBulkDelete={bulkDelete}
          />
        </div>
      )}

      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          All Products {products.length > 0 && `(${regularProducts.length})`}
        </h2>
        <ProductsTable
          products={regularProducts}
          loading={loading && products.length === 0}
          hasMore={hasMore}
          onLoadMore={loadMore}
          onToggleFavorite={toggleFavorite}
          onEdit={handleOpenEdit}
          onDelete={deleteProduct}
          onBulkDelete={bulkDelete}
        />
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
          </DialogHeader>

          <ProductForm
            initialData={editingProduct || undefined}
            categories={categories}
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
