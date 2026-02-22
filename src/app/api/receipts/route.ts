import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CreateReceiptInput } from '@/types/receipt';
import { matchProduct } from '@/lib/products/matching';
import { smartCreateProduct, ReceiptContext } from '@/lib/llm/product-intelligence';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const input: CreateReceiptInput = await request.json();

    // REC-007: Duplicate Detection
    // Check if the user already has a receipt with the exact same amount, date, and store name
    let isDuplicate = false;
    if (input.total !== null && input.purchaseDate && input.storeName) {
      const { data: existingDuplicate } = await supabase
        .from('receipts')
        .select('id')
        .eq('user_id', user.id)
        .eq('total_amount', input.total)
        .eq('purchase_date', input.purchaseDate)
        .ilike('store_name', input.storeName)
        .neq('status', 'deleted')
        .limit(1);

      if (existingDuplicate && existingDuplicate.length > 0) {
        isDuplicate = true;
      }
    }

    const { data: receipt, error: receiptError } = await supabase
      .from('receipts')
      .insert({
        user_id: user.id,
        store_name: input.storeName,
        store_address: input.storeAddress,
        store_phone: input.storePhone,
        receipt_number: input.receiptNumber,
        purchase_date: input.purchaseDate,
        subtotal_amount: input.subtotal,
        tax_amount: input.tax,
        discount_amount: input.discount,
        total_amount: input.total,
        currency: input.currency,
        raw_text: input.rawText,
        ocr_confidence: input.ocrConfidence,
        ocr_provider: input.ocrProvider,
        image_path: input.imagePath,
        status: 'completed',
      })
      .select()
      .single();

    if (receiptError) {
      console.error('Receipt insert error:', receiptError);
      return NextResponse.json(
        { error: 'Failed to create receipt' },
        { status: 500 }
      );
    }

    if (input.items.length > 0) {
      const context: ReceiptContext = {
        storeName: input.storeName || 'Unknown Store',
        storeType: 'General', 
        otherItems: input.items.map(i => i.itemName),
        totalAmount: input.total,
        currency: input.currency
      };

      const receiptItemsPromises = input.items.map(async (item) => {
        let productId = item.productIdOverride || null;
        let categoryIdOverride = item.categoryIdOverride || null;

        // 1. Try to match an existing product if no override was provided
        if (!productId) {
          const match = await matchProduct(item.itemName, user.id, supabase);
          
          if (match && match.confidence > 0.8) {
             productId = match.productId;
          } else {
             // 2. If no match, intelligently create a new product
             const { product, prediction } = await smartCreateProduct(item.itemName, context, user.id, supabase);
             if (product) {
                productId = product.id;
                // Only apply Smart Category Prediction if User didn't override it manually
                if (!categoryIdOverride) {
                   categoryIdOverride = prediction?.categoryId || null;
                }
             }
          }
        }

        return {
          receipt_id: receipt.id,
          product_id: productId,
          item_name: item.itemName,
          item_name_normalized: item.itemName.toLowerCase().trim(),
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.totalPrice,
          category_id_override: categoryIdOverride,
          extraction_confidence: input.ocrConfidence,
          is_verified: input.ocrConfidence >= 0.8,
          needs_review: input.ocrConfidence < 0.8,
        };
      });

      const receiptItems = await Promise.all(receiptItemsPromises);

      const { error: itemsError } = await supabase
        .from('receipt_items')
        .insert(receiptItems);

      if (itemsError) {
        console.error('Receipt items insert error:', itemsError);
        await supabase.from('receipts').delete().eq('id', receipt.id);
        return NextResponse.json(
          { error: 'Failed to create receipt items' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: receipt.id,
        storeName: receipt.store_name,
        totalAmount: receipt.total_amount,
        purchaseDate: receipt.purchase_date,
        itemsCount: input.items.length,
        isDuplicate, // Return flag to frontend
      },
    });
  } catch (error) {
    console.error('Receipt save error:', error);
    return NextResponse.json(
      { error: 'Failed to save receipt' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // REC-008: Advanced Filtering Options
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const minAmount = searchParams.get('minAmount');
    const maxAmount = searchParams.get('maxAmount');
    const storeName = searchParams.get('storeName');

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let query = supabase
      .from('receipts')
      .select('*, receipt_items(*)', { count: 'exact' })
      .eq('user_id', user.id)
      .neq('status', 'deleted'); // Exclude soft-deleted receipts

    // Apply filters conditionally
    if (startDate) {
      query = query.gte('purchase_date', startDate);
    }
    if (endDate) {
      query = query.lte('purchase_date', endDate);
    }
    if (minAmount) {
      query = query.gte('total_amount', parseFloat(minAmount));
    }
    if (maxAmount) {
      query = query.lte('total_amount', parseFloat(maxAmount));
    }
    if (storeName) {
      query = query.ilike('store_name', `%${storeName}%`);
    }

    const { data: receipts, error, count } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Receipts fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch receipts' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: receipts,
      pagination: {
        limit,
        offset,
        count,
        hasMore: offset + limit < (count || 0),
      },
    });
  } catch (error) {
    console.error('Receipts fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch receipts' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Receipt ID required' }, { status: 400 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify ownership first
    const { data: existing, error: checkError } = await supabase
      .from('receipts')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (checkError || !existing) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 });
    }

    // REC-006: Soft Delete
    const { error: deleteError } = await supabase
      .from('receipts')
      .update({ status: 'deleted' })
      .eq('id', id);

    if (deleteError) {
      console.error('Receipt delete error:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete receipt' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: 'Receipt deleted successfully' });
  } catch (error) {
    console.error('Receipt delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete receipt' },
      { status: 500 }
    );
  }
}
