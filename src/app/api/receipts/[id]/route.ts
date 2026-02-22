import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ReceiptFormData } from '@/components/receipts/receipt-form';

// GET /api/receipts/[id] - Fetch a single receipt
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: receiptId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: receipt, error } = await supabase
      .from('receipts')
      .select('*, receipt_items(*, category_override:categories!receipt_items_category_id_override_fkey(name), product:products(category:categories(name)))')
      .eq('id', receiptId)
      .eq('user_id', user.id)
      .single();

    if (error || !receipt) {
      return NextResponse.json({ error: 'Receipt not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: receipt });
  } catch (error) {
    console.error('Fetch receipt error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// PUT /api/receipts/[id] - Update a receipt (used by Edit mode)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: receiptId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const updates: ReceiptFormData = await request.json();

    // 1. Verify ownership
    const { data: existing, error: checkError } = await supabase
      .from('receipts')
      .select('id')
      .eq('id', receiptId)
      .eq('user_id', user.id)
      .single();

    if (checkError || !existing) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    // 2. Update the main receipt record
    const { error: updateError } = await supabase
      .from('receipts')
      .update({
        store_name: updates.storeName,
        purchase_date: updates.purchaseDate,
        currency: updates.currency,
        subtotal_amount: updates.subtotal,
        tax_amount: updates.tax,
        discount_amount: updates.discount,
        total_amount: updates.total,
        updated_at: new Date().toISOString()
      })
      .eq('id', receiptId);

    if (updateError) {
      throw updateError;
    }

    // 3. For MVP, easiest way to update items is delete all and re-insert 
    // (since they likely don't have deeply nested relations attached yet)
    await supabase.from('receipt_items').delete().eq('receipt_id', receiptId);

    if (updates.items.length > 0) {
      const newItems = updates.items.map(i => ({
         receipt_id: receiptId,
         item_name: i.name,
         item_name_normalized: i.name.toLowerCase().trim(),
         quantity: i.quantity,
         unit_price: i.unitPrice,
         total_price: i.totalPrice,
         category_id_override: i.categoryIdOverride || null,
      }));

      const { error: itemsError } = await supabase
        .from('receipt_items')
        .insert(newItems);

      if (itemsError) throw itemsError;
    }

    return NextResponse.json({ success: true, message: 'Receipt updated' });
  } catch (error) {
    console.error('Update receipt error:', error);
    return NextResponse.json({ error: 'Failed to update receipt' }, { status: 500 });
  }
}
