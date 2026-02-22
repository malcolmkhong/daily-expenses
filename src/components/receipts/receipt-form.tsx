import { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { Trash2, Plus, Calendar, Store, DollarSign, Percent, Tag, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ParsedReceipt, ReceiptItem } from '@/lib/ocr/client';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types/category';
import { ProductMatcher } from '@/components/receipts/product-matcher';

export interface ReceiptFormData {
    storeName: string;
    purchaseDate: string;
    currency: string;
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    items: ReceiptItem[];
}

interface ReceiptFormProps {
    initialData: ParsedReceipt | any;
    onSubmit: (data: ReceiptFormData) => void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

export function ReceiptForm({ initialData, onSubmit, isSubmitting = false, submitLabel = "Confirm & Save" }: ReceiptFormProps) {
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const supabase = createClient();
            const { data } = await supabase.from('categories').select('*').order('sort_order');
            if (data) setCategories(data);
        }
        fetchCategories();
    }, []);

    const { control, handleSubmit, register, watch, setValue, formState: { errors } } = useForm<ReceiptFormData>({
        defaultValues: {
            storeName: initialData?.store?.name || initialData?.storeName || '',
            purchaseDate: initialData?.purchaseDate || new Date().toISOString().split('T')[0],
            currency: initialData?.currency || 'USD',
            subtotal: initialData?.subtotal || 0,
            tax: initialData?.tax || 0,
            discount: initialData?.discount || 0,
            total: initialData?.total || 0,
            items: initialData?.items || [],
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items'
    });

    // Watch items to auto-calculate totals
    const watchItems = watch('items');
    const watchTax = watch('tax');
    const watchDiscount = watch('discount');

    // Optional: Auto-calculate totals if line items change. 
    // However, often OCR gets the total right but misses an item.
    // We'll provide a button to strictly re-calc from line items instead.
    const handleRecalculateTotals = () => {
        const newSubtotal = watchItems.reduce((acc, item) => acc + (Number(item.totalPrice) || 0), 0);
        setValue('subtotal', Number(newSubtotal.toFixed(2)));
        const newTotal = newSubtotal + Number(watchTax || 0) - Number(watchDiscount || 0);
        setValue('total', Number(newTotal.toFixed(2)));
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-12">
            {/* 1. Header Details */}
            <section className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2 flex items-center gap-2">
                    <Store className="w-5 h-5 text-gray-500" /> General Info
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-gray-700">Store Name</label>
                        <Input {...register('storeName', { required: 'Store name is required' })} />
                        {errors.storeName && <p className="text-red-500 text-xs">{errors.storeName.message}</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-gray-700">Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input type="date" className="pl-9" {...register('purchaseDate', { required: 'Date is required' })} />
                        </div>
                        {errors.purchaseDate && <p className="text-red-500 text-xs">{errors.purchaseDate.message}</p>}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium text-gray-700">Currency</label>
                        <Input {...register('currency')} placeholder="USD" />
                    </div>
                </div>
            </section>

            {/* 2. Line Items */}
            <section className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <Tag className="w-5 h-5 text-gray-500" /> Line Items
                    </h3>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => append({ name: '', quantity: 1, unitPrice: 0, totalPrice: 0 })}
                    >
                        <Plus className="w-4 h-4 mr-1" /> Add Item
                    </Button>
                </div>

                <div className="space-y-3">
                    {fields.map((field, index) => (
                        <Card key={field.id} className="overflow-hidden">
                            <CardContent className="p-3">
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider">Item Name</label>
                                        <Input {...register(`items.${index}.name` as const, { required: true })} className="h-9" placeholder="Product name" />
                                    </div>

                                    <div className="w-full sm:w-48 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider">Link Product</label>
                                        <Controller
                                            control={control}
                                            name={`items.${index}.productIdOverride` as any}
                                            render={({ field }) => (
                                                <ProductMatcher
                                                    itemName={watch(`items.${index}.name` as const)}
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    <div className="w-full sm:w-36 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider">Category</label>
                                        <select
                                            {...register(`items.${index}.categoryIdOverride` as const)}
                                            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <option value="">Auto-Detect</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="w-full sm:w-20 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider">Qty</label>
                                        <Input type="number" step="1" {...register(`items.${index}.quantity` as const, { valueAsNumber: true })} className="h-9" />
                                    </div>

                                    <div className="w-full sm:w-24 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider">Price</label>
                                        <Input type="number" step="0.01" {...register(`items.${index}.unitPrice` as const, { valueAsNumber: true })} className="h-9" />
                                    </div>

                                    <div className="w-full sm:w-28 space-y-1">
                                        <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Total</label>
                                        <Input type="number" step="0.01" {...register(`items.${index}.totalPrice` as const, { valueAsNumber: true })} className="h-9 font-semibold bg-gray-50" />
                                    </div>

                                    <div className="flex items-end pb-[2px]">
                                        <Button type="button" variant="ghost" size="icon" className="h-9 text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => remove(index)}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {fields.length === 0 && (
                        <div className="text-center py-8 text-gray-500 border-2 border-dashed rounded-lg">
                            No line items extracted.
                        </div>
                    )}
                </div>
            </section>

            {/* 3. Totals */}
            <section className="space-y-4 bg-gray-50 p-4 rounded-xl border">
                <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-gray-500" /> Summary
                    </h3>
                    <Button type="button" variant="ghost" size="sm" onClick={handleRecalculateTotals} className="text-xs h-7">
                        Auto-calc from items
                    </Button>
                </div>

                <div className="space-y-3 max-w-sm ml-auto">
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-gray-600">Subtotal</span>
                        <div className="relative w-32">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input type="number" step="0.01" {...register('subtotal', { valueAsNumber: true })} className="pl-6 h-9 text-right" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-gray-600 flex items-center gap-1">Tax <Percent className="w-3 h-3" /></span>
                        <div className="relative w-32">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                            <Input type="number" step="0.01" {...register('tax', { valueAsNumber: true })} className="pl-6 h-9 text-right" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <span className="text-sm text-gray-600">Discount</span>
                        <div className="relative w-32">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">-$</span>
                            <Input type="number" step="0.01" {...register('discount', { valueAsNumber: true })} className="pl-6 h-9 text-right text-green-600" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-3 border-t">
                        <span className="text-base font-bold text-gray-900">Total</span>
                        <div className="relative w-32">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-900 font-bold">$</span>
                            <Input type="number" step="0.01" {...register('total', { valueAsNumber: true, required: true })} className="pl-6 h-10 text-right font-bold text-lg border-primary-500 focus-visible:ring-primary-500" />
                        </div>
                    </div>
                    {errors.total && <p className="text-red-500 text-xs text-right">Total is required</p>}
                </div>
            </section>

            {/* 4. Submit */}
            <div className="pt-4 border-t sticky bottom-0 bg-white/80 backdrop-blur pb-4">
                <Button type="submit" className="w-full text-lg h-12" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin mr-2" />
                            Saving...
                        </>
                    ) : (
                        submitLabel
                    )}
                </Button>
            </div>
        </form>
    );
}
