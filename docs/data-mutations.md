# Data Mutations Standards

These rules apply to every data mutation (insert, update, delete) in the app.
They are **incredibly important**. Do not deviate from them.

## 1. Mutations live in helper functions in `src/data`

- **Every database write must be done through a helper function** located in
  the `src/data` directory (e.g. `src/data/workouts.ts`).
- Helpers wrap the database calls made with **Drizzle ORM**. Do **not** use raw
  SQL (no `sql` template strings for whole statements, no `pool.query`, no raw
  driver calls).
- Server actions, components and anything else must never import `db` and write
  inline; they always call a `src/data` helper.
- Helpers are the only place that imports the `db` client for writing.

```ts
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkout(
  userId: string,
  data: { name: string; startedAt: Date },
) {
  const [workout] = await db
    .insert(workouts)
    .values({ userId, ...data })
    .returning();
  return workout;
}
```

## 2. Mutations are done via Server Actions in `actions.ts`

- **Every mutation must be triggered through a Server Action** (`"use server"`).
- Do **NOT** mutate data via route handlers (`src/app/api/**/route.ts`) or
  directly from client components.
- Server actions live in a file named **`actions.ts`**, **collocated** with the
  route/feature that uses them (e.g. `src/app/dashboard/actions.ts`).
- Client components may import and call these actions (e.g. from a form's
  submit handler), but the mutation itself always runs in the action.

## 3. Server action parameters are typed, never `FormData`

- Every parameter of a server action must have an explicit TypeScript type.
- **Do NOT use `FormData` as a parameter type.** Pass a plain, typed object
  instead; the caller reads form state and builds that object.
- Prefer a single typed params object, with the type inferred from the zod
  schema (see below).

```ts
// BAD
export async function createWorkoutAction(formData: FormData) {}

// GOOD
export async function createWorkoutAction(params: CreateWorkoutParams) {}
```

## 4. Server actions MUST validate their arguments with zod

- **Every server action must validate all of its arguments with
  [zod](https://zod.dev) before doing anything else.** TypeScript types are not
  enough: server actions are public endpoints and receive untrusted input at
  runtime.
- Define the schema in the `actions.ts` file, infer the param type from it
  with `z.infer`, and use `safeParse` (or `parse`) at the top of the action.
- Return or throw a clear error when validation fails; never call a `src/data`
  helper with unvalidated input.

```ts
// src/app/dashboard/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
  startedAt: z.coerce.date(),
});

type CreateWorkoutParams = z.infer<typeof createWorkoutSchema>;

export async function createWorkoutAction(params: CreateWorkoutParams) {
  const parsed = createWorkoutSchema.safeParse(params);
  if (!parsed.success) {
    return { error: "Invalid input" };
  }

  const { userId } = await auth();
  if (!userId) {
    return { error: "Unauthorized" };
  }

  const workout = await createWorkout(userId, parsed.data);
  return { data: workout };
}
```

## 5. Users can ONLY modify their own data

This is **critical**, and mirrors the rule in `docs/data-fetching.md`.

- Get the user id from the Clerk session on the server (`auth()` from
  `@clerk/nextjs/server`). **Never** accept a user id from the client as an
  action argument.
- Reject unauthenticated calls (no `userId`) before calling any helper.
- Every update/delete helper must constrain by the owner's user id as well as
  the record id (e.g. `where(and(eq(t.id, id), eq(t.userId, userId)))`), so
  guessing another record's id changes nothing.
- When adding a new mutation helper, double-check that it is scoped to the
  user.
