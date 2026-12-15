# Project IX

[![CI](https://github.com/thihanhein20/project_4X/actions/workflows/ci.yml/badge.svg)](https://github.com/thihanhein20/project_4X/actions/workflows/ci.yml)

**Computer-based IELTS practice platform**

_Practice. Progress. Perform._

## 1. Overview

Project IX is a web application designed to simulate the computer-delivered IELTS examination experience. Its initial focus is Academic Reading, with realistic timed examinations, interactive reading tools, automatic marking and performance tracking. The platform is independent of official IELTS test providers and can later expand to Listening, Writing and Speaking.

## 2. Objectives

- Recreate the computer-based reading examination experience.
- Improve reading comprehension, accuracy and time management.
- Provide automatic marking, estimated band scores and answer explanations.
- Identify weaknesses and track progress over time.
- Establish a modular foundation for future IELTS modules.

## 3. Reading examination engine

- Three passages, 40 questions and a 60-minute timer for full Academic Reading tests.
- Resizable split-screen layout with independently scrollable passage and question panels.
- Text highlighting and removal, question flagging and numbered navigation.
- Automatic answer saving, manual submission and submission when time expires.
- Restore saved attempts after accidental refresh; preserve the examination deadline.
- Distraction-free desktop interface and optional full-screen mode.

## 4. Question types

**MVP:** True/False/Not Given; Yes/No/Not Given; multiple choice; sentence completion; summary completion; matching headings; matching information.

**Later:** Matching features; matching sentence endings; table, note and flow-chart completion; diagram labelling; short-answer questions.

Support question-specific word limits, alternative accepted answers and appropriate answer validation.

## 5. Practice modes

- Full examination: 40 questions in 60 minutes.
- Passage practice: individual reading passages.
- Question practice: targeted question types.
- Untimed practice: flexible learning without time restrictions.
- Review mode: correct answers, explanations and previous responses.

## 6. Results and analytics

Show raw scores out of 40, estimated band scores, time taken, accuracy by passage and question type, incorrect answers, explanations, examination history and score progression. Band conversions are estimates and may vary by test and IELTS module.

## 7. Content management

An authorised administrator can create and edit tests, passages, question groups, answer keys, alternative answers, explanations, difficulty levels and draft/published status. Use original or appropriately licensed materials; do not reproduce copyrighted examination books without permission.

## 8. Proposed technology stack

- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui.
- Backend: Next.js Route Handlers.
- Persistent learner storage: Heaven App Data over its authenticated JSON document API.
- Authentication: Auth.js.
- Object storage: S3-compatible storage, when needed.
- Testing: Vitest and Playwright.
- Deployment: Docker, Nginx and GitHub Actions.

## 9. Architecture

Use a modular monolith initially. The browser communicates with the Next.js application, which contains examination, scoring, content management and analytics modules. Heaven App Data stores candidate records, attempts, answers and results as JSON documents. Reading test content is versioned with the app and is not learner data.

Keep answer keys server-side during examinations. Validate submissions on the server, persist deadlines, and make final submission idempotent. Separate published test versions from editable drafts so historical results remain reproducible.

## 10. Development roadmap

### Phase 1 - Foundation

- [x] Project setup and database design.
- [x] Reading interface and passage rendering.
- [x] Question rendering, timer and navigation.
- [x] Basic practice session with original sample content.

### Phase 2 - Examination engine

- [x] Implement MVP question types.
- [x] Automatic answer saving and recovery.
- [x] Submission, answer validation and scoring.
- [x] Results and answer review.

### Phase 3 - Content and analytics

- [ ] Authentication and access control.
- [ ] Administration dashboard and examination editor.
- [ ] Examination history and performance analytics.
- [ ] Target band tracking and automated tests.

### Phase 4 - Expansion

- [ ] Listening module.
- [ ] Writing module and optional AI-assisted feedback.
- [ ] Speaking practice.
- [ ] Full IELTS mock examinations.

## 11. Project identity and scope

- Codename: Project IX (IX represents the maximum IELTS band score of nine).
- Repository: `project-ix`.
- Initial platform: desktop web.
- Initial module: Academic Reading.
- Architecture: modular monolith.

The proposed stack, feature priorities and Academic Reading scope are initial design decisions, not fixed requirements. Prioritise a usable reading examination engine before complex dashboards or AI features.

## 12. Access codes (no login)

Candidates never create an account. On their first visit they receive a personal access code such as
`K7QM-4XPD-92HT` (12 characters, about 60 bits of randomness, without look-alike characters such as
`0`/`O` or `1`/`I`/`L`). Entering the code on any device restores their tests and results.

- Only an HMAC-SHA256 digest of the code is stored (keyed with `ACCESS_CODE_SECRET`); the digest is the candidate document id in Heaven.
- The code is kept in an HTTP-only, SameSite=Lax cookie; it is the candidate's only credential.
- Attempts belonging to another code are reported as "not found".
- Changing `ACCESS_CODE_SECRET` invalidates every existing code.

## 13. Getting started

Requirements: Node.js 22+ and npm. Set up the Heaven App Data app `project_4x_app` before enabling persistent learner storage.

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000. Without Heaven configuration, the app uses an in-memory store and all learner data is lost on restart. To use Heaven App Data, register a server-side install once:

```bash
curl -X POST "https://heaven.hanindustries.net/data/v1/project_4x_app/register" \
  -H "Content-Type: application/json" -d '{"label":"Project IX server"}'
```

Copy the returned `secret` (`hv_...`) into `HEAVEN_APP_KEY` in the hosting provider's server environment. Set `HEAVEN_APP_URL` to `https://heaven.hanindustries.net/data/v1/project_4x_app` and set `ACCESS_CODE_SECRET` to a separate random value. Never expose `HEAVEN_APP_KEY` in browser code or commit it.

To run the whole production stack (app and Nginx on http://localhost:8080):

```bash
docker compose up --build
```

### Scripts

| Script                                  | Purpose                                        |
| --------------------------------------- | ---------------------------------------------- |
| `npm run dev` / `build` / `start`       | Develop, build and serve the app               |
| `npm run lint` / `format` / `typecheck` | ESLint, Prettier and TypeScript checks         |
| `npm test` / `test:coverage`            | Unit, component and integration tests (Vitest) |
| `npm run test:e2e`                      | End-to-end tests in Chromium (Playwright)      |
| `npm run check`                         | Everything CI's first job runs                 |

## 14. Project structure

```
src/
  app/                      Next.js routes: pages and /api route handlers (thin)
  components/               shared UI primitives (shadcn/ui style)
  lib/                      framework-free helpers (env, errors, formatting)
  server/                   composition root, session cookie, HTTP helpers
  modules/
    candidate/              access codes: domain, service, repositories, UI
    reading/
      domain/               pure logic: content schema, marking, band scores, timing rules
      application/          use cases (ReadingService) and repository ports
      infrastructure/       Heaven App Data and in-memory repositories
      content/              original sample tests
      ui/                   exam screen, results and dashboard components
e2e/                        Playwright tests
test/                       shared test fixtures and setup
```

Dependencies point inwards: `domain` has no framework imports, `application` depends on `domain`
and on repository interfaces, and `infrastructure` implements those interfaces. The composition root
in `src/server/container.ts` chooses Heaven App Data or the in-memory store.

Reading content is stored as an immutable, versioned JSON document validated by Zod
(`src/modules/reading/domain/content-schema.ts`). Answer keys never leave the server during an
attempt; the public schema strips them. Deadlines are stored on the server, answers saved shortly
after the deadline are accepted within a 30-second grace period, expired attempts are submitted
automatically, and submission is idempotent.

## 15. Testing and CI/CD

- **Unit and component tests** (Vitest, Testing Library) cover the domain, services, the autosave
  queue, highlighting and UI components.
- **Unit and component tests** cover the storage-independent application services and UI.
- **End-to-end tests** (Playwright) drive the real app: access codes, full and passage practice,
  autosave across a refresh, highlighting, submission, results and access control.

GitHub Actions:

- `ci.yml` (every push and pull request): format check, lint, typecheck, unit tests with coverage,
  end-to-end tests, and a Docker build.
- `cd.yml` (pushes to `main` and `v*` tags): publishes `ghcr.io/<owner>/<repo>`. Deployment over SSH using `docker-compose.prod.yml` is
  opt-in: set the `DEPLOY_ENABLED` variable and the secrets listed at the top of the workflow.

Branches: `main` holds released work; development happens on `claude/dev` and reaches `main`
through pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) for coding standards.
