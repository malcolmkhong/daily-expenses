-- Enable pg_trgm for industry-standard fuzzy matching (trigram similarity)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create an RPC to find the best product matches using trigram similarity
CREATE OR REPLACE FUNCTION match_product_fuzzy(
  search_name TEXT,
  user_uuid UUID,
  similarity_threshold FLOAT DEFAULT 0.3,
  limit_count INTEGER DEFAULT 5
)
RETURNS TABLE (
  product_id UUID,
  product_name TEXT,
  confidence FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    similarity(p.name_normalized, search_name) AS confidence
  FROM 
    products p
  WHERE 
    p.user_id = user_uuid
    AND p.deleted_at IS NULL
    AND similarity(p.name_normalized, search_name) >= similarity_threshold
  ORDER BY 
    confidence DESC,
    p.usage_count DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
