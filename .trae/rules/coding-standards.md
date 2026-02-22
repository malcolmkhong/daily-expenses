# Missing Rules for Full Consistency

# Naming & Files
- Component files: PascalCase (e.g., `UserCard.tsx`).
- Non-component files: kebab-case (e.g., `use-auth.ts`).
- Custom hooks: prefix with `use` (e.g., `useFetchData`).
- All exports: named exports preferred; default only for primary component.

# Imports
- Order imports: external → internal → relative → styles.
- Group with empty lines.
- No unused imports (enforced by ESLint).
- Absolute imports via `@/` alias for `src/`.

# Component Structure
- Define props interface first: `interface Props { ... }`.
- Destructure props in params: `function Component({ prop1, prop2 }: Props)`.
- Default props via destructuring defaults.
- Always add `key` in lists; use stable IDs.

# Accessibility
- Semantic elements over div/span when possible.
- Add `alt`, `aria-label`, `role` where needed.
- Keyboard navigation support.
- Color contrast compliant.

# Performance
- Use `React.memo` for pure presentational components.
- `useMemo` / `useCallback` for expensive values/functions.
- Avoid inline functions in props for child components.

# State & Hooks
- Prefer local state; use Context only for global data.
- Custom hooks for shared logic.
- No logic in render; extract to hooks/variables.

# Testing
- Unit tests with Vitest/React Testing Library.
- Test user behavior, not implementation.
- Required: render tests, interaction tests, critical edge cases.

# Folder Structure
- `/src/components/ui` for primitives.
- `/src/components/features` for page-specific.
- `/src/hooks`, `/src/lib`, `/src/types`, `/src/utils`.