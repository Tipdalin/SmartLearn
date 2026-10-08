# SmartLearn — AI-Powered Learning Assistant (Frontend)

Next.js 16 (App Router, Cache Components) + React 19 + TypeScript + Tailwind CSS v4.
Students organize sources in personal workspaces, chat with an AI tutor that cites
those sources, and generate summaries, notes, quizzes and flashcards. Instructors
run classrooms with chapters, lessons, materials and activities.

The app runs fully on an in-memory **mock API** until a Spring Boot backend is available.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional
npm run dev                  # http://localhost:3000
npm run lint
npm run build
```

Demo login: any email/password (the password `wrong-password` shows the error state).
The demo user is a verified instructor who teaches one classroom and is enrolled in two.
Join code for the join flow: `K8S-4WRK`.

## Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Spring Boot gateway base URL. Empty → mock API. |
| `NEXT_PUBLIC_USE_MOCK_API` | `true` forces the mock API even if a URL is set. |

No secrets live in client code. Auth is designed around an httpOnly session cookie
set by the backend (`credentials: "include"`); no tokens are kept in localStorage
(only the theme preference is stored there).

## Project structure

```text
src/
├── app/
│   ├── (auth)/            login, register, forgot-password, reset-password
│   ├── (app)/             authenticated shell (sidebar, header, mobile bottom nav)
│   │   ├── dashboard/
│   │   ├── workspace/[workspaceId]/   overview, sources(/[sourceId]), chat, notes,
│   │   │                              summaries, quizzes(/[quizId]), flashcards(/[deckId]), settings
│   │   ├── classroom/     list, join, [classroomId]
│   │   ├── tutor/  learning/  search/  notifications/  settings/[section]
│   └── page.tsx           landing page
├── components/
│   ├── ui/                design-system primitives (shadcn-style, Radix based)
│   ├── shared/            states, QueryState, Markdown, FileUploader, SearchInput…
│   ├── layout/ workspace/ sources/ ai/ notes/ learning/ classroom/ settings/ …
├── features/              TanStack Query hooks per domain (+ query keys, chat streaming hook)
├── lib/
│   ├── api/               API abstraction: one interface + HTTP implementation per domain
│   ├── mock/              seed data + mock services implementing the same interfaces
│   ├── validations/       Zod schemas
│   ├── constants/  utils/
├── hooks/  types/  config/
```

### Data flow

`component → features/* hook (TanStack Query) → lib/api/<domain>.ts → mock service | HTTP`

Each `lib/api/<domain>.ts` declares an interface (e.g. `WorkspaceApi`) and exports
`env.useMockApi ? mockWorkspaceApi : httpWorkspaceApi`. To integrate the backend,
point `NEXT_PUBLIC_API_URL` at it and align the endpoint paths in the HTTP
implementations — components don't change. AI chat streams via SSE
(`streamSse` in `lib/api/http.ts`, events typed as `ChatStreamEvent`).

### Design system

All colors are tokens in `src/app/globals.css` (`primary-50…950` with `#4F46E5`
as primary, semantic `success|warning|danger|info`, neutrals `background`, `surface`,
`surface-secondary`, `border`, `fg`, `fg-secondary`, `fg-muted`), with a dark theme.
Components use token classes only (`bg-surface`, `text-fg-muted`, …).

### Next.js 16 notes

- `cacheComponents` + `partialPrefetching` are on: dynamic `params` are resolved
  inside `<Suspense>` (`params.then(...)`), and URL/data hooks sit under Suspense.
- `features/use-query.ts` wraps `useQuery` so data fetched in the browser never
  causes hydration mismatches when Suspense boundaries hydrate late.
