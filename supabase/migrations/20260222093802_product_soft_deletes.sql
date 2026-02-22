-- Add soft delete column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Update the search function to respect soft deletes
CREATE OR REPLACE FUNCTION search_products(
  search_query TEXT,
  user_uuid UUID,
  limit_count INTEGER DEFAULT 10,
  offset_count INTEGER DEFAULT 0
)
RETURNS SETOF products AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM products p
  WHERE p.user_id = user_uuid
    AND p.deleted_at IS NULL
    AND (
      p.name ILIKE '%' || search_query || '%'
      OR p.name_normalized ILIKE '%' || search_query || '%'
      OR p.barcode = search_query
    )
  ORDER BY
    CASE WHEN p.name ILIKE search_query || '%' THEN 0 ELSE 1 END,
    p.usage_count DESC,
    p.name ASC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
