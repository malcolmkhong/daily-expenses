import { SupabaseClient } from '@supabase/supabase-js';
import { Product } from '@/types/product';

export interface ProductMatch {
  productId: string;
  productName: string;
  confidence: number;
}

/**
 * Normalizes a product name for better matching.
 * Converts to lowercase, trims whitespace, removes special characters,
 * and removes common stop words.
 */
export function normalizeProductName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\b(a|an|the|of|for|with)\b/g, '')
    .trim();
}

/**
 * Returns a list of potential product matches ordered by confidence.
 * Used for building the manual selection UI.
 */
export async function findFuzzyProductMatches(
  itemName: string,
  userId: string,
  supabase: SupabaseClient,
  limit: number = 5
): Promise<ProductMatch[]> {
  const normalized = normalizeProductName(itemName);

  const { data: fuzzyMatches } = await supabase.rpc('match_product_fuzzy', {
    search_name: normalized,
    user_uuid: userId,
    similarity_threshold: 0.2, // Lower threshold for UI suggestions
    limit_count: limit,
  });

  if (!fuzzyMatches || fuzzyMatches.length === 0) {
    return [];
  }

  return fuzzyMatches.map((match: any) => ({
    productId: match.product_id,
    productName: match.product_name,
    confidence: match.confidence,
  }));
}

/**
 * Attempts to match a raw item name from a receipt to an existing product.
 * Returns the best match or null if no good match is found.
 */
export async function matchProduct(
  itemName: string,
  userId: string,
  supabase: SupabaseClient
): Promise<ProductMatch | null> {
  const normalized = normalizeProductName(itemName);

  // 1. Exact match on normalized name
  const { data: exactMatches } = await supabase
    .from('products')
    .select('id, name')
    .eq('user_id', userId)
    .eq('name_normalized', normalized)
    .limit(1);

  if (exactMatches && exactMatches.length > 0) {
    return {
      productId: exactMatches[0].id,
      productName: exactMatches[0].name,
      confidence: 1.0,
    };
  }

  // 2. Fuzzy match using the actual trigram similarity RPC
  const matches = await findFuzzyProductMatches(itemName, userId, supabase, 1);

  if (matches.length > 0) {
    const best = matches[0];
    
    // Auto-accept if confidence is very high (>= 0.7 is a strong trigram match)
    if (best.confidence >= 0.7) {
      return best;
    }
    
    // Otherwise, return it but with its actual computed score (e.g. 0.4)
    // The caller can decide whether to auto-link (e.g., if > 0.8) or defer to review
    return best;
  }

  return null;
}
