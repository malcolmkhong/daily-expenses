import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { CreateProductInput, UpdateProductInput } from '@/types/product';
import { z } from 'zod';

const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  default_category_id: z.string().uuid().optional().nullable(),
  default_store: z.string().optional(),
  typical_price: z.number().min(0).optional().nullable(),
  typical_unit: z.string().optional(),
  barcode: z.string().optional(),
  image_url: z.string().url().optional().nullable(),
});

const updateProductSchema = createProductSchema.extend({
  id: z.string().uuid('Invalid product ID'),
  is_favorite: z.boolean().optional(),
}).partial({ name: true });

const patchProductSchema = z.object({
  id: z.string().uuid('Invalid product ID').optional(),
  ids: z.array(z.string().uuid()).optional(),
  action: z.enum(['increment_usage', 'toggle_favorite', 'bulk_delete']),
});

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const search = searchParams.get('search') || '';
    const categoryId = searchParams.get('categoryId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = supabase
      .from('products')
      .select('*')
      .eq('user_id', user.id)
      .is('deleted_at', null)
      .order('usage_count', { ascending: false })
      .order('name', { ascending: true })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.ilike('name_normalized', `%${search.toLowerCase()}%`);
    }

    if (categoryId) {
      query = query.eq('default_category_id', categoryId);
    }

    const { data: products, error } = await query;

    if (error) {
      console.error('Products fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch products' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = createProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { name, description, default_category_id, default_store, typical_price, typical_unit, barcode, image_url } = validation.data;

    const { data: existingProduct } = await supabase
      .from('products')
      .select('id')
      .eq('user_id', user.id)
      .ilike('name_normalized', name.toLowerCase().trim())
      .limit(1)
      .single();

    if (existingProduct) {
      return NextResponse.json(
        { error: 'Product with this name already exists' },
        { status: 409 }
      );
    }

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        user_id: user.id,
        name: name.trim(),
        name_normalized: name.toLowerCase().trim(),
        description: description || null,
        default_category_id: default_category_id || null,
        default_store: default_store || null,
        typical_price: typical_price || null,
        typical_unit: typical_unit || null,
        barcode: barcode || null,
        image_url: image_url || null,
        is_favorite: false,
        usage_count: 0,
        last_purchased_at: null,
      })
      .select()
      .single();

    if (error) {
      console.error('Product create error:', error);
      return NextResponse.json(
        { error: 'Failed to create product' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Product create error:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = updateProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { id, name, description, default_category_id, default_store, typical_price, typical_unit, barcode, image_url, is_favorite } = validation.data;

    const updateData: Record<string, unknown> = {};

    if (name) {
      updateData.name = name.trim();
      updateData.name_normalized = name.toLowerCase().trim();
    }
    if (description !== undefined) updateData.description = description;
    if (default_category_id !== undefined) updateData.default_category_id = default_category_id;
    if (default_store !== undefined) updateData.default_store = default_store;
    if (typical_price !== undefined) updateData.typical_price = typical_price;
    if (typical_unit !== undefined) updateData.typical_unit = typical_unit;
    if (barcode !== undefined) updateData.barcode = barcode;
    if (image_url !== undefined) updateData.image_url = image_url;
    if (is_favorite !== undefined) updateData.is_favorite = is_favorite;

    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Product update error:', error);
      return NextResponse.json(
        { error: 'Failed to update product' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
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
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('products')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error('Product delete error:', error);
      return NextResponse.json(
        { error: 'Failed to delete product' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error('Product delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validation = patchProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation Error', details: validation.error.format() },
        { status: 400 }
      );
    }

    const { id, ids, action } = validation.data;

    if (action === 'bulk_delete') {
      if (!ids || ids.length === 0) {
        return NextResponse.json({ error: 'IDs are required for bulk delete' }, { status: 400 });
      }

      const { error } = await supabase
        .from('products')
        .update({ deleted_at: new Date().toISOString() })
        .in('id', ids)
        .eq('user_id', user.id);

      if (error) {
        console.error('Bulk delete error:', error);
        return NextResponse.json({ error: 'Failed to bulk delete products' }, { status: 500 });
      }

      return NextResponse.json({ success: true });
    }

    if (!id) {
      return NextResponse.json({ error: 'ID is required for this action' }, { status: 400 });
    }

    if (action === 'increment_usage') {
      const { data: product, error } = await supabase
        .rpc('increment_product_usage', { product_id: id, user_id: user.id })
        .select()
        .single();

      if (error) {
        console.error('Product usage increment error:', error);
        return NextResponse.json(
          { error: 'Failed to update product usage' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: product,
      });
    }

    if (action === 'toggle_favorite') {
      const { data: product, error } = await supabase
        .from('products')
        .select('is_favorite')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Product favorite toggle error:', error);
        return NextResponse.json(
          { error: 'Failed to toggle favorite' },
          { status: 500 }
        );
      }

      const { data: updatedProduct, error: updateError } = await supabase
        .from('products')
        .update({ is_favorite: !product.is_favorite })
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) {
        console.error('Product favorite toggle error:', updateError);
        return NextResponse.json(
          { error: 'Failed to toggle favorite' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        data: updatedProduct,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Product patch error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
