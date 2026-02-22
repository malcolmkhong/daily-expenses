export interface Product {
  id: string;
  user_id: string;
  name: string;
  name_normalized: string;
  description: string | null;
  default_category_id: string | null;
  default_store: string | null;
  typical_price: number | null;
  typical_unit: string | null;
  barcode: string | null;
  image_url: string | null;
  is_favorite: boolean;
  usage_count: number;
  last_purchased_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  default_category_id?: string;
  default_store?: string;
  typical_price?: number;
  typical_unit?: string;
  barcode?: string;
  image_url?: string;
  is_favorite?: boolean;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  id: string;
}

export interface ProductSearchResult {
  id: string;
  name: string;
  default_category_id: string | null;
  typical_price: number | null;
  usage_count: number;
}
