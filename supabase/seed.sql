-- Seed data for Daily Expenses Tracker
-- This file populates the database with initial required records.

-- Insert Default/System Categories
INSERT INTO categories (name, icon, color, is_system)
VALUES 
  ('Groceries', 'shopping-cart', '#22c55e', true),
  ('Dining', 'utensils', '#f97316', true),
  ('Transportation', 'car', '#3b82f6', true),
  ('Shopping', 'shopping-bag', '#ec4899', true),
  ('Entertainment', 'film', '#8b5cf6', true),
  ('Health', 'heart-pulse', '#ef4444', true),
  ('Utilities', 'zap', '#eab308', true),
  ('Other', 'tag', '#6b7280', true)
ON CONFLICT DO NOTHING;

-- You can add more seed data here, for example:
-- Subscription tiers, initial settings, or mock products for development.
