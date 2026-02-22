'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ReceiptForm, ReceiptFormData } from '@/components/receipts/receipt-form';
import { ParsedReceipt } from '@/lib/ocr/client';

export default function ReviewPage() {
    const router = useRouter();
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [ocrData, setOcrData] = useState<ParsedReceipt | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [duplicateWarning, setDuplicateWarning] = useState<boolean>(false);

    useEffect(() => {
        const storedImage = sessionStorage.getItem('pendingReceiptImage');
        const storedData = sessionStorage.getItem('pendingReceiptData');

        if (storedImage && storedData) {
            setImageBase64(storedImage);
            try {
                setOcrData(JSON.parse(storedData));
            } catch (e) {
                console.error("Failed to parse OCR data", e);
                setError("Invalid receipt data found.");
            }
        } else {
            router.replace('/scan');
        }
    }, [router]);

    const handleSubmit = async (formData: ReceiptFormData) => {
        if (!imageBase64) return;

        setIsSubmitting(true);
        setError(null);

        const submitPayload = {
            storeName: formData.storeName,
            purchaseDate: formData.purchaseDate,
            currency: formData.currency,
            subtotal: formData.subtotal,
            tax: formData.tax,
            discount: formData.discount,
            total: formData.total,
            items: formData.items.map(i => ({
                itemName: i.name,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                totalPrice: i.totalPrice,
                categoryIdOverride: i.categoryIdOverride || null,
            })),
            base64Image: imageBase64,
            ocrConfidence: ocrData?.confidence || 1.0,
            rawText: ocrData?.rawText || '',
        };

        try {
            const res = await fetch('/api/receipts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submitPayload),
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to save receipt');
            }

            sessionStorage.removeItem('pendingReceiptImage');
            sessionStorage.removeItem('pendingReceiptData');

            if (data.data?.isDuplicate) {
                setDuplicateWarning(true);
            } else {
                router.push('/receipts');
            }

        } catch (err: any) {
            setError(err.message || "An unexpected error occurred saving the receipt.");
            setIsSubmitting(false);
        }
    };

    const handleGoBack = () => {
        if (confirm("Are you sure? This will discard the scanned receipt.")) {
            sessionStorage.removeItem('pendingReceiptImage');
            sessionStorage.removeItem('pendingReceiptData');
            router.replace('/scan');
        }
    };

    if (!imageBase64 || !ocrData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500 animate-pulse">Loading receipt data...</p>
            </div>
        );
    }

    if (duplicateWarning) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full p-6 text-center space-y-4">
                    <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Potential Duplicate Detected</h2>
                    <p className="text-gray-500">
                        We saved your receipt, but it looks identical (same store, date, and amount) to one you already have.
                    </p>
                    <div className="pt-4">
                        <Button onClick={() => router.push('/receipts')} className="w-full">
                            View My Receipts
                        </Button>
                    </div>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b px-4 py-3 sticky top-0 z-30 flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={handleGoBack} className="shrink-0 -ml-2">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                    <h1 className="text-lg font-bold text-gray-900 leading-tight">Review Receipt</h1>
                    <p className="text-xs text-gray-500">Please verify AI extraction before saving</p>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">

                <section className="w-full lg:w-1/2 lg:sticky lg:top-24">
                    <Card className="overflow-hidden bg-gray-900 shadow-lg">
                        <div className="bg-black/80 px-4 py-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-white/80">Original Image</span>
                            {ocrData.confidence > 0.8 ? (
                                <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full"><CheckCircle2 className="w-3 h-3" /> High Confidence</span>
                            ) : (
                                <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-full"><AlertTriangle className="w-3 h-3" /> Low Confidence</span>
                            )}
                        </div>
                        <div className="relative aspect-[3/4] md:aspect-auto md:h-[calc(100vh-12rem)] w-full overflow-auto custom-scroll">
                            <img
                                src={imageBase64}
                                alt="Scanned receipt"
                                className="w-full h-auto min-h-full object-contain object-top"
                            />
                        </div>
                    </Card>
                </section>

                <section className="w-full lg:w-1/2 bg-white rounded-xl shadow-sm border p-4 sm:p-6 relative">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 flex items-start gap-2">
                            <span className="font-bold shrink-0 mt-[2px]">Error:</span> {error}
                        </div>
                    )}

                    <ReceiptForm
                        initialData={ocrData}
                        onSubmit={handleSubmit}
                        isSubmitting={isSubmitting}
                        submitLabel="Confirm & Save Receipt"
                    />
                </section>
            </main>
        </div>
    );
}
