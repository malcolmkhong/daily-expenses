'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit2, Check, Download, Trash2, Calendar, Store, DollarSign, Tag, Loader2 } from 'lucide-react';
import { ReceiptForm, ReceiptFormData } from '@/components/receipts/receipt-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReceiptDetailPage() {
    const router = useRouter();
    const params = useParams();
    const receiptId = params.id as string;

    const [receipt, setReceipt] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchReceipt();
    }, [receiptId]);

    const fetchReceipt = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/receipts/${receiptId}`);
            if (!res.ok) throw new Error('Failed to fetch receipt');
            const data = await res.json();
            setReceipt(data.data);
        } catch (err: any) {
            setError(err.message || 'An error occurred loading the receipt');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = async (formData: ReceiptFormData) => {
        setIsSaving(true);
        try {
            const res = await fetch(`/api/receipts/${receiptId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error('Failed to update receipt');

            await fetchReceipt(); // Reload fresh data
            setIsEditing(false); // Close edit mode
        } catch (err: any) {
            alert(err.message || 'Error updating receipt');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this receipt?')) return;

        try {
            const res = await fetch(`/api/receipts?id=${receiptId}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            router.push('/receipts');
        } catch (err) {
            alert('Error deleting receipt');
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
        );
    }

    if (error || !receipt) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50">
                <p className="text-red-500">{error || 'Receipt not found'}</p>
                <Button onClick={() => router.push('/receipts')}>Back to Receipts</Button>
            </div>
        );
    }

    // Map database format to the form format exactly
    const formDataFormat = {
        storeName: receipt.store_name,
        purchaseDate: receipt.purchase_date,
        currency: receipt.currency,
        subtotal: receipt.subtotal_amount,
        tax: receipt.tax_amount,
        discount: receipt.discount_amount,
        total: receipt.total_amount,
        items: receipt.receipt_items.map((i: any) => ({
            name: i.item_name,
            quantity: i.quantity,
            unitPrice: i.unit_price,
            totalPrice: i.total_price,
            categoryIdOverride: i.category_id_override || ''
        }))
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <header className="bg-white border-b px-4 py-3 sticky top-0 z-30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => (isEditing ? setIsEditing(false) : router.push('/receipts'))} className="shrink-0 -ml-2">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 leading-tight">
                            {isEditing ? 'Edit Receipt' : 'Receipt Details'}
                        </h1>
                    </div>
                </div>

                {!isEditing && (
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                            <Edit2 className="w-4 h-4 mr-2" /> Edit
                        </Button>
                        <Button variant="destructive" size="icon" onClick={handleDelete}>
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                )}
            </header>

            <main className="max-w-4xl mx-auto p-4 md:p-6 mt-4">
                {isEditing ? (
                    <Card className="p-6">
                        <ReceiptForm
                            initialData={formDataFormat}
                            onSubmit={handleUpdate}
                            isSubmitting={isSaving}
                            submitLabel="Save Changes"
                        />
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* Split logic: Left info/items, Right image */}
                        <div className="md:col-span-2 space-y-6">
                            <Card>
                                <CardHeader className="pb-3 border-b">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="text-xl">{receipt.store_name}</CardTitle>
                                            <p className="text-gray-500 text-sm mt-1 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(receipt.purchase_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-2xl font-bold block">${receipt.total_amount?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Line Items</h4>
                                    <div className="space-y-3">
                                        {receipt.receipt_items.map((item: any) => (
                                            <div key={item.id} className="flex justify-between items-center py-2 border-b last:border-0 border-gray-100">
                                                <div>
                                                    <p className="font-medium text-gray-900">{item.item_name}</p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-xs text-gray-500">{item.quantity} x ${item.unit_price}</span>
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                                            {item.category_override?.name || item.product?.category?.name || 'Uncategorized'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <p className="font-medium">${item.total_price?.toFixed(2)}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-6 pt-4 border-t space-y-2">
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Subtotal</span>
                                            <span>${receipt.subtotal_amount?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-600">
                                            <span>Tax</span>
                                            <span>${receipt.tax_amount?.toFixed(2)}</span>
                                        </div>
                                        {receipt.discount_amount > 0 && (
                                            <div className="flex justify-between text-sm text-green-600">
                                                <span>Discount</span>
                                                <span>-${receipt.discount_amount?.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-base font-bold text-gray-900 pt-2">
                                            <span>Total</span>
                                            <span>${receipt.total_amount?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card>
                                <CardHeader className="pb-3 border-b bg-gray-50">
                                    <CardTitle className="text-sm font-semibold text-gray-500 uppercase flex items-center gap-2">
                                        <Store className="w-4 h-4" /> Original Image
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    {receipt.image_path ? (
                                        <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                                            {/* Assuming the image_path is an R2 URL. R2 implementation is pending, 
                            so for now we might just have a placeholder or a data-uri. */}
                                            <img
                                                src={receipt.image_path}
                                                alt="Receipt original"
                                                className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                                                onClick={() => window.open(receipt.image_path, '_blank')}
                                            />
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center text-gray-400">
                                            No image available
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                    </div>
                )}
            </main>
        </div>
    );
}
