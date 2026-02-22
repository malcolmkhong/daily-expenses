import type { Receipt } from '@/types/receipt';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Store, FileText } from 'lucide-react';

interface RecentReceiptsProps {
  receipts: Receipt[];
  loading: boolean;
}

export function RecentReceipts({ receipts, loading }: RecentReceiptsProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Receipts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-lg p-4 h-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Receipts</CardTitle>
      </CardHeader>
      <CardContent>
        {receipts.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No receipts yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Scan your first receipt to get started
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {receipts.map(receipt => (
              <div
                key={receipt.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg">
                    <Store className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {receipt.store_name || 'Unknown Store'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {receipt.purchase_date
                        ? new Date(receipt.purchase_date).toLocaleDateString()
                        : 'No date'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${receipt.total_amount?.toFixed(2) || '0.00'}
                  </p>
                  <p className="text-xs text-gray-500">items</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
