# Project IX

**Computer-based IELTS practice platform**

*Practice. Progress. Perform.*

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
- Database: PostgreSQL with Prisma ORM.
- Authentication: Auth.js.
- Object storage: S3-compatible storage, when needed.
- Testing: Vitest and Playwright.
- Deployment: Docker, Nginx and GitHub Actions.

## 9. Architecture

Use a modular monolith initially. The browser communicates with the Next.js application, which contains examination, scoring, content management and analytics modules. PostgreSQL stores users, tests, passages, questions, attempts, answers and results. Optional object storage holds media assets.

Keep answer keys server-side during examinations. Validate submissions on the server, persist deadlines, and make final submission idempotent. Separate published test versions from editable drafts so historical results remain reproducible.

## 10. Development roadmap

### Phase 1 - Foundation

- [ ] Project setup and database design.
- [ ] Reading interface and passage rendering.
- [ ] Question rendering, timer and navigation.
- [ ] Basic practice session with original sample content.

### Phase 2 - Examination engine

- [ ] Implement MVP question types.
- [ ] Automatic answer saving and recovery.
- [ ] Submission, answer validation and scoring.
- [ ] Results and answer review.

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
