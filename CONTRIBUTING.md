# Contributing to Project IX

## Workflow

1. Branch from `claude/dev` (or work on it directly for small changes).
2. Keep commits focused and use [Conventional Commits](https://www.conventionalcommits.org/):
   `feat(reading): add matching features questions`, `fix(exam): keep timer after refresh`.
3. Run `npm run check` (and `npm run test:e2e` for UI changes) before pushing.
4. Open a pull request into `main`; CI must be green before merging.

## Coding standards

- **TypeScript strict mode** with `noUncheckedIndexedAccess`. Avoid `any` and non-null assertions
  unless an invariant is guaranteed and obvious from the surrounding code.
- **Formatting** is Prettier's job (`npm run format`); **linting** uses ESLint with the Next.js,
  React Hooks, accessibility and import-order rules (`npm run lint`).
- **Naming**: files in `kebab-case`, React components in `PascalCase`, functions and variables in
  `camelCase`, constants in `UPPER_SNAKE_CASE`.
- **Architecture**: keep business rules in `modules/*/domain` (pure functions, no framework
  imports). Route handlers and pages only parse input, call a service and shape the response.
  Access data through repository interfaces; wire implementations only in `src/server/container.ts`.
- **Validation**: validate every request body with Zod at the boundary; trust nothing from the
  browser. Answer keys must never be sent to the client before an attempt is submitted.
- **Errors**: throw `AppError` helpers (`notFound`, `conflict`, ...) for expected failures; anything
  else becomes a generic 500 without internal details.
- **Accessibility**: use semantic elements and labels; every control must work with the keyboard.
- **Comments** explain _why_, not _what_.

## Tests

- Every domain rule and service use case needs unit tests (`*.test.ts` next to the code).
- Repository changes need an integration test (`*.integration.test.ts`, runs when `DATABASE_URL` is set).
- User-visible flows need a Playwright test in `e2e/`.

## Content

Only add original or properly licensed reading material. Never copy passages or questions from
published IELTS books. New tests go in `src/modules/reading/content/` and must pass the content
schema; changing a published test's content creates a new version when seeded.
