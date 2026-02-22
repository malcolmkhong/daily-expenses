import { DollarSign, Receipt, TrendingUp, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface SummaryCardsProps {
  totalSpent: number;
  receiptCount: number;
  averagePerReceipt: number;
  loading: boolean;
}

export function SummaryCards({
  totalSpent,
  receiptCount,
  averagePerReceipt,
  loading,
}: SummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 rounded-lg p-4 h-28" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-600">Total Spent</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${totalSpent.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">This month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Receipt className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-600">Receipts</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{receiptCount}</p>
          <p className="text-xs text-gray-500 mt-1">Scanned this month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-600">Average</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            ${averagePerReceipt.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Per receipt</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Calendar className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-600">Last Scan</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">-</p>
          <p className="text-xs text-gray-500 mt-1">No receipts yet</p>
        </CardContent>
      </Card>
    </div>
  );
}
