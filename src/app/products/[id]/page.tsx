'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Package, Clock, DollarSign, Tag, Star, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Product } from '@/types/product';

interface ProductDetail extends Product {
    category?: { name: string };
    recent_purchases: any[];
}

export default function ProductDetailPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [product, setProduct] = useState<ProductDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`/api/products/${params.id}`);
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || 'Failed to load product');
                }

                setProduct(result.data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [params.id]);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-8 h-8 bg-gray-200 rounded animate-pulse" />
                    <div className="w-48 h-8 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 h-64 bg-gray-100 rounded-lg animate-pulse" />
                    <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="container mx-auto px-4 py-16 text-center">
                <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <h1 className="text-xl font-medium text-gray-900 mb-2">Product Not Found</h1>
                <p className="text-gray-500 mb-6">{error || 'The product you are looking for does not exist or has been deleted.'}</p>
                <Link href="/products">
                    <Button>Back to Products</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link href="/products" className="p-2 -ml-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-2xl font-bold flex-1 flex items-center gap-3">
                    {product.name}
                    {product.is_favorite && <Star className="w-5 h-5 text-yellow-500 fill-current" />}
                </h1>
                <Button variant="outline" onClick={() => router.push('/products')}>
                    Edit in List
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Details */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle>Product Details</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                            <div>
                                <span className="text-gray-500 block mb-1">Description</span>
                                <span className="font-medium text-gray-900">{product.description || 'No description provided'}</span>
                            </div>

                            <div>
                                <span className="text-gray-500 block mb-1">Category</span>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                                    <Tag className="w-3.5 h-3.5" />
                                    {product.category?.name || 'Uncategorized'}
                                </span>
                            </div>

                            <div>
                                <span className="text-gray-500 block mb-1">Typical Price</span>
                                <span className="font-medium text-gray-900 flex items-center">
                                    <DollarSign className="w-4 h-4 text-gray-400 mr-1" />
                                    {product.typical_price ? product.typical_price.toFixed(2) : 'Not set'}
                                    {product.typical_unit && <span className="text-gray-400 font-normal ml-1">/ {product.typical_unit}</span>}
                                </span>
                            </div>

                            <div>
                                <span className="text-gray-500 block mb-1">Barcode</span>
                                <span className="font-mono text-gray-700 bg-gray-50 px-2 py-0.5 rounded">{product.barcode || 'N/A'}</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Recent Purchases */}
                    <Card>
                        <CardHeader className="pb-3 border-b flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Recent Purchases</CardTitle>
                                <CardDescription>Latest scan history</CardDescription>
                            </div>
                            <Clock className="w-5 h-5 text-gray-400" />
                        </CardHeader>
                        <CardContent className="pt-4 p-0">
                            {product.recent_purchases.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 text-sm">
                                    No purchases found from scanned receipts.
                                </div>
                            ) : (
                                <div className="divide-y">
                                    {product.recent_purchases.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center px-6 py-4 hover:bg-gray-50 transition-colors">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {new Date(item.receipt?.purchase_date).toLocaleDateString(undefined, {
                                                        month: 'short', day: 'numeric', year: 'numeric'
                                                    })}
                                                </p>
                                                <p className="text-sm text-gray-500 flex items-center gap-1">
                                                    {item.receipt?.store_name || 'Unknown Store'}
                                                    <span className="mx-1">•</span>
                                                    Qty: {item.quantity}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900">${Number(item.total_price).toFixed(2)}</p>
                                                {item.unit_price && <p className="text-xs text-gray-500">${Number(item.unit_price).toFixed(2)} ea</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Stats */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <BarChart3 className="w-5 h-5 text-indigo-500" />
                                Usage Stats
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4 text-sm">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500">Total Uses</span>
                                <span className="font-medium text-gray-900 text-lg">{product.usage_count}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500">First Added</span>
                                <span className="font-medium text-gray-900">
                                    {new Date(product.created_at).toLocaleDateString()}
                                </span>
                            </div>
                            {product.last_purchased_at && (
                                <div className="flex justify-between items-center mt-2 pt-2 border-t">
                                    <span className="text-gray-500">Last Scanned</span>
                                    <span className="font-medium text-gray-900">
                                        {new Date(product.last_purchased_at).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
