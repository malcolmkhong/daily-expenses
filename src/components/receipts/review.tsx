import { useState } from 'react';
import { ParsedReceipt } from '@/lib/ocr/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Check, RotateCcw } from 'lucide-react';

interface ReceiptReviewProps {
  imageUrl: string;
  parsedReceipt: ParsedReceipt;
  onSave: (receipt: ParsedReceipt) => void;
  onCancel: () => void;
}

export function ReceiptReview({
  imageUrl,
  parsedReceipt,
  onSave,
  onCancel,
}: ReceiptReviewProps) {
  const [receipt, setReceipt] = useState<ParsedReceipt>(parsedReceipt);
  const [isProcessing, setIsProcessing] = useState(false);

  const updateStore = (field: string, value: string) => {
    setReceipt(prev => ({
      ...prev,
      store: { ...prev.store, [field]: value },
    }));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    setReceipt(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index
          ? { ...item, [field]: field === 'name' ? value : Number(value) }
          : item
      ),
    }));
  };

  const removeItem = (index: number) => {
    setReceipt(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const addItem = () => {
    setReceipt(prev => ({
      ...prev,
      items: [
        ...prev.items,
        { name: '', quantity: 1, unitPrice: 0, totalPrice: 0 },
      ],
    }));
  };

  const recalculateTotals = () => {
    const subtotal = receipt.items.reduce((sum, item) => sum + item.totalPrice, 0);
    setReceipt(prev => ({ ...prev, subtotal, total: subtotal + prev.tax - prev.discount }));
  };

  const handleSave = () => {
    setIsProcessing(true);
    onSave(receipt);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Review Receipt</h1>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              receipt.confidence >= 0.8
                ? 'bg-green-100 text-green-800'
                : receipt.confidence >= 0.5
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {Math.round(receipt.confidence * 100)}% confidence
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Receipt Image</CardTitle>
            </CardHeader>
            <CardContent>
              <img
                src={imageUrl}
                alt="Receipt"
                className="w-full rounded-lg border"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Store Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Store Name
                </label>
                <Input
                  value={receipt.store.name}
                  onChange={e => updateStore('name', e.target.value)}
                  placeholder="Store name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Receipt Number
                </label>
                <Input
                  value={receipt.store.receiptNumber || ''}
                  onChange={e => updateStore('receiptNumber', e.target.value)}
                  placeholder="Receipt #"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <Input
                  type="date"
                  value={receipt.purchaseDate}
                  onChange={e =>
                    setReceipt(prev => ({ ...prev, purchaseDate: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <Input
                  value={receipt.currency}
                  onChange={e =>
                    setReceipt(prev => ({ ...prev, currency: e.target.value }))
                  }
                  placeholder="USD"
                  maxLength={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Items</CardTitle>
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {receipt.items.map((item, index) => (
                <div
                  key={index}
                  className="flex gap-2 items-start p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1 space-y-2">
                    <Input
                      value={item.name}
                      onChange={e => updateItem(index, 'name', e.target.value)}
                      placeholder="Item name"
                    />
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={e => updateItem(index, 'quantity', e.target.value)}
                        placeholder="Qty"
                        min={1}
                        className="w-20"
                      />
                      <Input
                        type="number"
                        value={item.unitPrice}
                        onChange={e => updateItem(index, 'unitPrice', e.target.value)}
                        placeholder="Price"
                        min={0}
                        step={0.01}
                        className="w-24"
                      />
                      <Input
                        type="number"
                        value={item.totalPrice}
                        onChange={e => updateItem(index, 'totalPrice', e.target.value)}
                        placeholder="Total"
                        min={0}
                        step={0.01}
                        className="w-24"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {receipt.items.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No items detected. Add items manually.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Totals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">
                  {receipt.currency} {receipt.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tax</span>
                <Input
                  type="number"
                  value={receipt.tax}
                  onChange={e =>
                    setReceipt(prev => ({
                      ...prev,
                      tax: Number(e.target.value),
                      total: prev.subtotal + Number(e.target.value) - prev.discount,
                    }))
                  }
                  min={0}
                  step={0.01}
                  className="w-24 text-right"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Discount</span>
                <Input
                  type="number"
                  value={receipt.discount}
                  onChange={e =>
                    setReceipt(prev => ({
                      ...prev,
                      discount: Number(e.target.value),
                      total: prev.subtotal + prev.tax - Number(e.target.value),
                    }))
                  }
                  min={0}
                  step={0.01}
                  className="w-24 text-right"
                />
              </div>
              <div className="flex justify-between items-center pt-3 border-t">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-lg">
                  {receipt.currency} {receipt.total.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          <RotateCcw className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isProcessing} className="flex-1">
          {isProcessing ? (
            <span className="flex items-center">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Saving...
            </span>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Save Receipt
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
