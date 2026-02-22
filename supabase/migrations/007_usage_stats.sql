-- Usage statistics RPC function
-- This function calculates user's current usage for subscription limits

CREATE OR REPLACE FUNCTION get_user_usage_stats()
RETURNS TABLE (
  scans_this_month INTEGER,
  products_count INTEGER,
  categories_count INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE((
      SELECT COUNT(*)
      FROM receipts r
      WHERE r.user_id = auth.uid()
        AND r.created_at >= date_trunc('month', NOW())
        AND r.status = 'completed'
    ), 0) AS scans_this_month,

    COALESCE((
      SELECT COUNT(DISTINCT p.id)
      FROM products p
      WHERE p.user_id = auth.uid()
    ), 0) AS products_count,

    COALESCE((
      SELECT COUNT(*)
      FROM categories c
      WHERE c.user_id = auth.uid()
    ), 0) AS categories_count;
END;
$$;
