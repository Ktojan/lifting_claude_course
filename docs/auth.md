# Auth Standards

These rules apply to everything related to authentication and authorization in
the app. They are **incredibly important**. Do not deviate from them.

## 1. Clerk is the only auth provider

- This app uses **[Clerk](https://clerk.com)** (`@clerk/nextjs`) for all
  authentication.
- **Do NOT** implement auth any other way: no custom login forms that handle
  passwords, no hand-rolled sessions or JWTs, no NextAuth/Auth.js, no Neon Auth,
  no storing credentials in our database.
- Do not add another auth library alongside Clerk.

## 2. Setup in this app

- `src/proxy.ts` runs `clerkMiddleware()` (Next 16 uses `proxy.ts`, not
  `middleware.ts`). Keep it in place.
- `src/app/layout.tsx` wraps the app in `<ClerkProvider>`. Everything that uses
  Clerk must render inside it.
- Sign-in and sign-up pages live at `src/app/sign-in/[[...sign-in]]/page.tsx`
  and `src/app/sign-up/[[...sign-up]]/page.tsx`.
- Clerk keys live in `.env.local` (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`,
  `CLERK_SECRET_KEY`). Never commit them or hard-code them.
- Check the current Clerk docs / `clerk:clerk-nextjs-patterns` skill before using
  a Clerk API from memory, since the SDK changes between versions.

## 3. Use Clerk's prebuilt UI

- Use Clerk's components for auth UI: `SignInButton`, `SignUpButton`,
  `UserButton`, `SignIn`, `SignUp`.
- Conditionally render signed-in / signed-out UI with Clerk's `<Show>` component
  (`when="signed-in"` / `when="signed-out"`), as in the header in `layout.tsx`.
- Do not build custom sign-in/sign-up flows unless explicitly requested.
- The UI standards in `docs/ui.md` still apply to any buttons or layout around
  Clerk components.

## 4. Getting the current user (server side only)

- Read the session in **Server Components** (and server actions) with `auth()`
  from `@clerk/nextjs/server`:

```tsx
import { auth } from "@clerk/nextjs/server";

export default async function DashboardPage() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  // userId is now safe to pass to /data helpers
}
```

- Do **not** read the user id from the client, URL params, search params, form
  fields, or request bodies. The Clerk session on the server is the only source
  of truth.
- Do not use `useAuth` / `useUser` to decide what data a user may see. Client
  hooks are for UI only (e.g. showing a name), never for authorization.

## 5. Protect every page and action that touches user data

- Every protected Server Component or server action must check `userId` first
  and reject unauthenticated requests (`redirectToSignIn()` for pages, an error
  for actions) **before** calling any `/data` helper.
- Never rely on the middleware alone, or on hiding UI, to protect data. Always
  check `auth()` where the data is read or written.
- Pass `userId` into `/data` helpers and filter every query by it. See
  `docs/data-fetching.md` section 4: users may only access their own data.

## 6. Users in the database

- The Clerk user id (`userId`, a string such as `user_...`) is the identifier
  stored on user-owned rows (`userId` columns in `src/db/schema.ts`).
- Do not create a separate users/passwords table for authentication. Clerk owns
  identity; our database only references the Clerk user id.
