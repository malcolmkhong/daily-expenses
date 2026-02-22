# Tailwind Strict Rules
1. Apply utility classes directly in HTML/JSX/TSX.
2. No dynamic class strings (e.g., `bg-${color}`).
3. Use only tokens defined in `tailwind.config.js`.
4. `@layer components` only for reusable primitives (Button, Card, Input).
5. No global CSS beyond `@layer base` and `@layer components`.
6. Feature styles must stay in component file.
7. Use `cn` for conditional classes; no CSS abstractions.
8. No invented classes; only config/core plugins.

# Tailwind Minimality Rules
- Add classes only if they visibly change defaults.
- No redundant classes for consistency.
- Prioritize semantic HTML; minimize utility noise.
- Every class must have intentional, observable effect.