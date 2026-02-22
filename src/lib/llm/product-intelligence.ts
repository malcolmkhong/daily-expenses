import { SupabaseClient } from '@supabase/supabase-js';
import { Product } from '@/types/product';
import { DEFAULT_CATEGORIES } from '@/types/category';
import { normalizeProductName } from '@/lib/products/matching';

export interface CategoryPrediction {
  categoryId: string;
  categoryName: string;
  confidence: number;
  reasoning: string;
}

export interface ReceiptContext {
  storeName: string;
  storeType: string;
  otherItems: string[];
  totalAmount: number;
  currency: string;
}

// In-memory cache to avoid duplicate LLM calls during the same burst of receipt parsing
const predictionCache = new Map<string, CategoryPrediction>();

export async function smartCreateProduct(
  itemName: string,
  context: ReceiptContext,
  userId: string,
  supabase: SupabaseClient
): Promise<{ product: Product | null; prediction: CategoryPrediction | null }> {
  try {
    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      console.warn('GROQ_API_KEY not configured. Falling back to default category.');
      return { product: null, prediction: null };
    }

    const cacheKey = `${context.storeName}-${itemName}`.toLowerCase();
    let prediction = predictionCache.get(cacheKey);

    if (!prediction) {
      const categoriesList = DEFAULT_CATEGORIES.map(c => `- ${c.name}`).join('\n');
      const prompt = `You are a product categorization expert. Analyze the product and predict its category based strictly on the provided allowed categories.

Product: "${itemName}"
Store: "${context.storeName}" (${context.storeType})
Other items on receipt: ${JSON.stringify(context.otherItems.slice(0, 5))}
Total amount: ${context.currency} ${context.totalAmount}

Available categories:
${categoriesList}

Return JSON strictly in this format:
{
  "category_name": "One of the exact category names from the list above",
  "confidence": 0.95,
  "reasoning": "A short explanation of why this category fits"
}`;

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1, // Low temperature for consistent categorization
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        console.error('Groq categorization API error:', await response.text());
        return { product: null, prediction: null };
      }

      const data = await response.json();
      const content = JSON.parse(data.choices[0].message.content);
      
      // Match category name back to ID
      const { data: categoryRecord } = await supabase
        .from('categories')
        .select('id, name')
        .eq('name', content.category_name)
        .limit(1)
        .single();
        
      prediction = {
        categoryId: categoryRecord?.id || null, // Might be null if it didn't strictly match
        categoryName: content.category_name,
        confidence: content.confidence,
        reasoning: content.reasoning,
      };

      predictionCache.set(cacheKey, prediction);
    }

    // Now auto-create the actual product
    const normalized = normalizeProductName(itemName);
    
    // Check if it already exists to be safe
    const { data: existing } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', userId)
      .eq('name_normalized', normalized)
      .limit(1)
      .single();

    if (existing) {
      return { product: existing as Product, prediction };
    }
    
    // Create new product
    const { data: newProduct, error } = await supabase
      .from('products')
      .insert({
        user_id: userId,
        name: itemName,
        name_normalized: normalized,
        default_category_id: prediction.categoryId,
        default_store: context.storeName,
        is_favorite: false,
        usage_count: 0
      })
      .select()
      .single();

    if (error) {
      console.error('Error auto-creating product:', error);
      return { product: null, prediction };
    }

    return { product: newProduct as Product, prediction };
    
  } catch (err) {
    console.error('Error in smartCreateProduct:', err);
    return { product: null, prediction: null };
  }
}
