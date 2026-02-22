# Clean Code Rules

1. Use meaningful, descriptive names for variables, functions, components, and files.
2. Functions and components MUST be small: single responsibility, under 50 lines when possible.
3. No duplicated code; extract shared logic into reusable functions or components.
4. Prefer explicit over implicit; avoid magic numbers/strings—use constants.
5. Always use strict TypeScript types; no `any`.
6. Early returns preferred over deep nesting.
7. Keep components pure when possible; side effects in hooks/effects only.
8. Destructure props early; default values where sensible.
9. Error handling explicit: no silent failures.
10. Format with Prettier; enforce via linting.
11. Comments only for "why", never "what".
12. Tests required for new logic; aim for >90% coverage on critical paths.
13. Use // comments for pending features or optimizations.