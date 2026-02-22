import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = params.id;

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Join with categories to get the default category name
    const { data: product, error } = await supabase
      .from('products')
      .select('*, category:categories(name)')
      .eq('id', id)
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .single();

    if (error) {
      console.error('Product fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch product' },
        { status: 500 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Also fetch recent receipts that contain this product
    const { data: recentItems, error: itemsError } = await supabase
      .from('receipt_items')
      .select('*, receipt:receipts(*)')
      .eq('product_id', id)
      .order('created_at', { ascending: false })
      .limit(10);
      
    if (itemsError) {
      console.error('Failed to fetch recent purchases for product', itemsError);
    }

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        recent_purchases: recentItems || []
      },
    });
  } catch (error) {
    console.error('Product GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
