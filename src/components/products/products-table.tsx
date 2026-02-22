'use client';

import { useState } from 'react';
import { Star, Trash2, Edit2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/types/product';

interface ProductsTableProps {
    products: Product[];
    onToggleFavorite: (id: string) => void;
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
    onBulkDelete: (ids: string[]) => void;
    loading?: boolean;
    hasMore?: boolean;
    onLoadMore?: () => void;
}

export function ProductsTable({
    products,
    onToggleFavorite,
    onEdit,
    onDelete,
    onBulkDelete,
    loading,
    hasMore,
    onLoadMore
}: ProductsTableProps) {
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const toggleSelectAll = () => {
        if (selectedIds.size === products.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(products.map(p => p.id)));
        }
    };

    const toggleSelect = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const handleBulkDelete = () => {
        if (confirm(`Are you sure you want to delete ${selectedIds.size} products?`)) {
            onBulkDelete(Array.from(selectedIds));
            setSelectedIds(new Set());
        }
    };

    if (loading && products.length === 0) {
        return (
            <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-lg w-full" />
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 border rounded-lg bg-gray-50/50">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No products found</p>
                <p className="text-sm mt-1">Add your first product or try a different search</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {selectedIds.size > 0 && (
                <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <span className="text-sm text-blue-800 font-medium">
                        {selectedIds.size} products selected
                    </span>
                    <div className="flex gap-2">
                        <Button size="sm" variant="destructive" onClick={handleBulkDelete}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Selected
                        </Button>
                    </div>
                </div>
            )}

            <div className="border rounded-lg overflow-hidden bg-white">
                <div className="grid grid-cols-[40px_40px_1fr_auto_auto] items-center gap-4 p-4 border-b bg-gray-50/50 font-medium text-sm text-gray-500">
                    <input
                        type="checkbox"
                        checked={selectedIds.size === products.length && products.length > 0}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="sr-only">Favorite</span>
                    <span>Name & Details</span>
                    <span className="w-24 text-right">Price</span>
                    <span className="w-24 text-right">Actions</span>
                </div>

                <div className="divide-y">
                    {products.map(product => (
                        <div key={product.id} className="grid grid-cols-[40px_40px_1fr_auto_auto] items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                            <input
                                type="checkbox"
                                checked={selectedIds.has(product.id)}
                                onChange={() => toggleSelect(product.id)}
                                className="w-4 h-4 rounded border-gray-300"
                            />

                            <button
                                onClick={() => onToggleFavorite(product.id)}
                                className={`p-1 rounded ${product.is_favorite ? 'text-yellow-500' : 'text-gray-300 hover:text-gray-400'}`}
                            >
                                <Star className="w-5 h-5" fill={product.is_favorite ? 'currentColor' : 'none'} />
                            </button>

                            <div>
                                <p className="font-medium text-gray-900">{product.name}</p>
                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                    {product.usage_count > 0 && (
                                        <span>Used {product.usage_count}x</span>
                                    )}
                                    {product.barcode && (
                                        <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                            {product.barcode}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="w-24 text-right">
                                {product.typical_price ? (
                                    <span className="font-medium">${product.typical_price.toFixed(2)}</span>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </div>

                            <div className="w-24 flex items-center justify-end gap-1">
                                <button
                                    onClick={() => onEdit(product)}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                                    title="Edit Product"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => {
                                        if (confirm('Are you sure you want to delete this product?')) {
                                            onDelete(product.id);
                                        }
                                    }}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                                    title="Delete Product"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {hasMore && (
                <div className="flex justify-center pt-4">
                    <Button variant="outline" onClick={onLoadMore}>
                        Load More Products
                    </Button>
                </div>
            )}
        </div>
    );
}
