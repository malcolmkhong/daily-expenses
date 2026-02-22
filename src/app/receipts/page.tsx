'use client';

import { useReceipts } from '@/hooks/use-receipts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Receipt } from '@/types/receipt';
import Link from 'next/link';
import { Search, Filter, Calendar, Store, DollarSign, Clock, ChevronRight, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function ReceiptsPage() {
  const [search, setSearch] = useState('');

  // Filter state
  const [dateFilter, setDateFilter] = useState<'all' | 'week' | 'month'>('all');
  const [startDate, setStartDate] = useState<string | undefined>();
  const [endDate, setEndDate] = useState<string | undefined>();

  const { receipts, loading, error, deleteReceipt, refresh } = useReceipts();

  // Trigger refresh when filters change
  useEffect(() => {
    refresh({
      storeName: search || undefined,
      startDate,
      endDate,
    });
  }, [search, startDate, endDate, refresh]);

  const filteredReceipts = receipts;

  const totalSpent = filteredReceipts.reduce((sum, r) => sum + (r.total_amount || 0), 0);

  if (loading && receipts.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Scan History</h1>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="animate-pulse">
              <div className="h-24 bg-gray-200 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold">Scan History</h1>
        <Link href="/scan">
          <Button>
            <Clock className="w-4 h-4 mr-2" />
            New Scan
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search receipts..."
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={dateFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setDateFilter('all');
              setStartDate(undefined);
              setEndDate(undefined);
            }}
          >
            All
          </Button>
          <Button
            variant={dateFilter === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setDateFilter('week');
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              setStartDate(weekAgo.toISOString().split('T')[0]);
              setEndDate(undefined);
            }}
          >
            This Week
          </Button>
          <Button
            variant={dateFilter === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setDateFilter('month');
              const monthAgo = new Date();
              monthAgo.setMonth(monthAgo.getMonth() - 1);
              setStartDate(monthAgo.toISOString().split('T')[0]);
              setEndDate(undefined);
            }}
          >
            This Month
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Spent</p>
                <p className="text-xl font-bold">${totalSpent.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Filter className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Receipts</p>
                <p className="text-xl font-bold">{filteredReceipts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Average</p>
                <p className="text-xl font-bold">
                  ${filteredReceipts.length > 0 ? (totalSpent / filteredReceipts.length).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="p-4 mb-6 text-red-600 bg-red-50 rounded-lg">
          {error}
        </div>
      )}

      {filteredReceipts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No receipts found</p>
          <p className="text-sm mt-1">
            {search ? 'Try a different search term' : 'Scan your first receipt to get started'}
          </p>
          <Link href="/scan" className="inline-block mt-4">
            <Button variant="outline">Scan Receipt</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReceipts.map(receipt => (
            <Link href={`/receipts/${receipt.id}`} key={receipt.id} className="block">
              <ReceiptCard
                receipt={receipt}
                onDelete={(e) => {
                  e.preventDefault();
                  deleteReceipt(receipt.id);
                }}
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

interface ReceiptCardProps {
  receipt: Receipt;
  onDelete: (e: React.MouseEvent) => void;
}

function ReceiptCard({ receipt, onDelete }: ReceiptCardProps) {
  const date = new Date(receipt.created_at);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gray-100 rounded-lg">
          <Store className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <p className="font-medium text-gray-900">
            {receipt.store_name || 'Unknown Store'}
          </p>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formattedDate}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formattedTime}
            </span>
          </div>
          {receipt.receipt_items && receipt.receipt_items.length > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              {receipt.receipt_items.length} items
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900">
            ${receipt.total_amount?.toFixed(2) || '0.00'}
          </p>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(e);
            }}
            className="text-xs text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </div>
    </div>
  );
}
