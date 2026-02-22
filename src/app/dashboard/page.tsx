'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Receipt } from '@/types/receipt';
import { SummaryCards } from '@/components/dashboard/summary-cards';
import { RecentReceipts } from '@/components/dashboard/recent-receipts';
import { ScanButton } from '@/components/dashboard/scan-button';
import { Package, BarChart2 } from 'lucide-react';
import { useAuth } from '@/lib/auth/context';
import { UserMenu } from '@/components/ui/user-menu';

export default function DashboardPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { user } = useAuth();

  useEffect(() => {
    fetchReceipts();
  }, []);

  const fetchReceipts = async () => {
    try {
      const { data, error } = await supabase
        .from('receipts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setReceipts(data || []);
    } catch (error) {
      console.error('Failed to fetch receipts:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = receipts.reduce((sum, r) => sum + (r.total_amount || 0), 0);
  const averagePerReceipt = receipts.length > 0 ? totalSpent / receipts.length : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Daily Expenses</h1>
          {user && <UserMenu user={user} />}
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-6">
        <SummaryCards
          totalSpent={totalSpent}
          receiptCount={receipts.length}
          averagePerReceipt={averagePerReceipt}
          loading={loading}
        />

        <RecentReceipts receipts={receipts} loading={loading} />

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/products"
            className="flex items-center gap-3 p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow"
          >
            <Package className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">Products</p>
              <p className="text-sm text-gray-500">Manage products</p>
            </div>
          </Link>
          <Link
            href="/receipts"
            className="flex items-center gap-3 p-4 bg-white border rounded-lg hover:shadow-sm transition-shadow"
          >
            <BarChart2 className="w-5 h-5 text-green-600" />
            <div>
              <p className="font-medium text-gray-900">Analytics</p>
              <p className="text-sm text-gray-500">View reports</p>
            </div>
          </Link>
        </div>

        <ScanButton />
      </main>
    </div>
  );
}
