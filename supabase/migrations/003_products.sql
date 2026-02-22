-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  name_normalized VARCHAR(255) NOT NULL,
  description TEXT,
  default_category_id UUID,
  default_store VARCHAR(255),
  typical_price DECIMAL(10, 2),
  typical_unit VARCHAR(50),
  barcode VARCHAR(100),
  image_url TEXT,
  is_favorite BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  last_purchased_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT fk_default_category FOREIGN KEY (default_category_id)
    REFERENCES categories(id) ON DELETE SET NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_name_normalized ON products(name_normalized);
CREATE INDEX IF NOT EXISTS idx_products_default_category ON products(default_category_id);
CREATE INDEX IF NOT EXISTS idx_products_usage_count ON products(usage_count DESC);
CREATE INDEX IF NOT EXISTS idx_products_is_favorite ON products(is_favorite) WHERE is_favorite = TRUE;

-- Unique constraint for product names per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_user_name_unique
  ON products(user_id, name_normalized)
  WHERE deleted_at IS NULL;

-- Update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment product usage
CREATE OR REPLACE FUNCTION increment_product_usage(
  product_id UUID,
  user_id UUID
)
RETURNS products AS $$
BEGIN
  UPDATE products
  SET
    usage_count = usage_count + 1,
    last_purchased_at = NOW()
  WHERE id = product_id AND user_id = user_id;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Search products function (for autocomplete)
CREATE OR REPLACE FUNCTION search_products(
  search_query TEXT,
  user_uuid UUID,
  limit_count INTEGER DEFAULT 10
)
RETURNS SETOF products AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM products p
  WHERE p.user_id = user_uuid
    AND (
      p.name ILIKE '%' || search_query || '%'
      OR p.name_normalized ILIKE '%' || search_query || '%'
      OR p.barcode = search_query
    )
  ORDER BY
    CASE WHEN p.name ILIKE search_query || '%' THEN 0 ELSE 1 END,
    p.usage_count DESC,
    p.name ASC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their own products"
  ON products FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own products"
  ON products FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own products"
  ON products FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own products"
  ON products FOR DELETE
  USING (auth.uid() = user_id);
