export interface Receipt {
  id: string;
  user_id: string;
  store_name: string | null;
  store_address: string | null;
  store_phone: string | null;
  store_id: string | null;
  receipt_number: string | null;
  purchase_date: string | null;
  transaction_type: string;
  subtotal_amount: number | null;
  tax_amount: number | null;
  discount_amount: number | null;
  total_amount: number;
  currency: string;
  raw_text: string | null;
  ocr_confidence: number | null;
  ocr_provider: string | null;
  image_path: string;
  thumbnail_path: string | null;
  status: string;
  error_message: string | null;
  notes: string | null;
  receipt_items: ReceiptItem[];
  created_at: string;
  updated_at: string;
}

export interface ReceiptItem {
  id: string;
  receipt_id: string;
  product_id: string | null;
  item_name: string;
  item_name_normalized: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  unit: string | null;
  description: string | null;
  department: string | null;
  category_id_override: string | null;
  extraction_confidence: number | null;
  is_verified: boolean;
  needs_review: boolean;
  created_at: string;
}

export interface CreateReceiptInput {
  userId: string;
  storeName: string | null;
  storeAddress: string | null;
  storePhone: string | null;
  receiptNumber: string | null;
  purchaseDate: string | null;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  rawText: string | null;
  ocrConfidence: number;
  ocrProvider: string;
  imagePath: string;
  items: {
    itemName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    categoryIdOverride?: string | null;
    productIdOverride?: string | null;
  }[];
}

export interface ReceiptWithItems extends Receipt {
  items: ReceiptItem[];
}
