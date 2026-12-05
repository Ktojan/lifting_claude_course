# Data Fetching Standards

These rules apply to every piece of data fetching in the app. They are
**incredibly important**. Do not deviate from them.

## 1. Data fetching happens in Server Components

- **Every read of data must be done in a Server Component.** No exceptions.
- Do **NOT** fetch data via:
  - Route handlers (`src/app/api/**/route.ts`)
  - Client components (`"use client"`), including `useEffect`, SWR, React
    Query, or `fetch` calls from the browser
  - Any other mechanism
- Client components are still allowed for interactive UI (e.g. a calendar or
  date picker, forms, toggles) as long as they **do not fetch data**. They
  receive data as props and may change the URL (e.g. search params) so the
  Server Component re-fetches.
- A Server Component calls a helper function from `/data` directly, then passes
  the result down to child components as props.

```tsx
// src/app/dashboard/page.tsx (Server Component)
import { auth } from "@clerk/nextjs/server";
import { getWorkoutsForUser } from "@/data/workouts";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) return null;

  const workouts = await getWorkoutsForUser(userId);
  // render workouts...
}
```

## 2. Database queries live in helper functions in `/data`

- All database queries must be done through helper functions located in the
  `/data` directory (e.g. `src/data/workouts.ts`).
- Server Components must never query the database inline; they always call a
  `/data` helper.
- Helpers are the only place that imports the `db` client for querying.

## 3. Drizzle ORM only: no raw SQL

- Helper functions **must** use Drizzle ORM (query builder / relational
  queries) to query the database.
- **Do not use raw SQL** (no `sql` template strings for whole queries, no
  `pool.query`, no raw driver calls).

## 4. Users can ONLY access their own data

This is **critical**. A logged-in user must never be able to read another
user's data.

- Every `/data` helper that returns user-owned data must take the current
  user's id and filter by it in the query (e.g. `where(eq(table.userId, userId))`).
- Get the user id from the Clerk session on the server (`auth()` from
  `@clerk/nextjs/server`). **Never** trust a user id that comes from the
  client, URL params, or search params.
- When fetching a single record by id, always also constrain by the owner's
  user id, so guessing another record's id returns nothing.
- Reject unauthenticated requests (no `userId`) before calling any helper.
- When adding a new helper, double-check that its query is scoped to the user.
