import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { findFuzzyProductMatches } from '@/lib/products/matching';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name');
    const limitParams = searchParams.get('limit');
    const limit = limitParams ? parseInt(limitParams, 10) : 5;

    if (!name) {
      return NextResponse.json(
        { error: 'Product name is required for matching' },
        { status: 400 }
      );
    }

    const matches = await findFuzzyProductMatches(name, user.id, supabase, limit);

    return NextResponse.json({
      success: true,
      data: matches,
    });
  } catch (error) {
    console.error('Product match GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product matches' },
      { status: 500 }
    );
  }
}
