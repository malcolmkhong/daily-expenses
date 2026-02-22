# Additional Rule 
- Component files SHOULD NOT exceed 500 lines (enforce via ESLint max-lines or editorconfig).
- Each component file should have a single primary export (e.g., `export default function Button() { ... }`).
- Avoid nested components unless they are truly “subcomponents” of the parent.
- All components must have a clear, self-documenting name (e.g., `Button`, `Card`, `Input`).
- Use `@layer components` for any shared, reusable components.
- All component files must be located in the `src/components` directory.