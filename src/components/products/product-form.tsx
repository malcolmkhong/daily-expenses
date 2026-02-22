'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Product, CreateProductInput, UpdateProductInput } from '@/types/product';
import { Category } from '@/types/category';

const productFormSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    description: z.string().optional(),
    default_category_id: z.string().uuid().optional().or(z.literal('')),
    default_store: z.string().optional(),
    typical_price: z.number().min(0).optional().or(z.nan()),
    typical_unit: z.string().optional(),
    barcode: z.string().optional(),
    image_url: z.string().url('Invalid URL').optional().or(z.literal('')),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
    initialData?: Product;
    categories: Category[];
    onSubmit: (data: CreateProductInput | UpdateProductInput) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
}

export function ProductForm({ initialData, categories, onSubmit, onCancel, isLoading }: ProductFormProps) {
    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: {
            name: initialData?.name || '',
            description: initialData?.description || '',
            default_category_id: initialData?.default_category_id || '',
            default_store: initialData?.default_store || '',
            typical_price: initialData?.typical_price || undefined,
            typical_unit: initialData?.typical_unit || '',
            barcode: initialData?.barcode || '',
            image_url: initialData?.image_url || '',
        },
    });

    const handleSubmit = async (values: ProductFormValues) => {
        const payload = {
            ...initialData,
            ...values,
            default_category_id: values.default_category_id || null,
            typical_price: Number.isNaN(values.typical_price) ? null : values.typical_price,
            image_url: values.image_url || null,
        };

        // Satisfy TypeScript by explicitly enforcing id if it exists
        if (initialData?.id) {
            await onSubmit({ ...payload, id: initialData.id, description: payload.description || undefined, default_store: payload.default_store || undefined, typical_unit: payload.typical_unit || undefined, barcode: payload.barcode || undefined, image_url: payload.image_url || undefined, default_category_id: payload.default_category_id || undefined } as UpdateProductInput);
        } else {
            await onSubmit({ ...payload, description: payload.description || undefined, default_store: payload.default_store || undefined, typical_unit: payload.typical_unit || undefined, barcode: payload.barcode || undefined, image_url: payload.image_url || undefined, default_category_id: payload.default_category_id || undefined } as CreateProductInput);
        }
    };

    return (
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name *
                </label>
                <Input
                    {...form.register('name')}
                    placeholder="e.g., Organic Whole Milk"
                    className={form.formState.errors.name ? 'border-red-500' : ''}
                />
                {form.formState.errors.name && (
                    <p className="text-red-500 text-xs mt-1">{form.formState.errors.name.message}</p>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                </label>
                <Input
                    {...form.register('description')}
                    placeholder="Optional description"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category
                    </label>
                    <select
                        {...form.register('default_category_id')}
                        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <option value="">Select a category</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Typical Price
                    </label>
                    <Input
                        type="number"
                        step="0.01"
                        {...form.register('typical_price', { valueAsNumber: true })}
                        placeholder="0.00"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Typical Unit (e.g., gal, kg)
                    </label>
                    <Input
                        {...form.register('typical_unit')}
                        placeholder="Optional"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Barcode
                    </label>
                    <Input
                        {...form.register('barcode')}
                        placeholder="Optional barcode"
                    />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
                {onCancel && (
                    <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'Saving...' : (initialData?.id ? 'Update Product' : 'Create Product')}
                </Button>
            </div>
        </form>
    );
}
