# HireLoop

Job hunting platform built with Next.js, shadcn/ui, Better Auth, and MongoDB.

## Authentication

Auth pages live at `/sign-in` and `/sign-up` and support email/password plus
Google OAuth via [Better Auth](https://www.better-auth.com/).

Set these in `.env.local`:

```bash
BETTER_AUTH_SECRET=          # any long random string
BETTER_AUTH_URL=             # optional; falls back to NEXT_PUBLIC_BETTER_AUTH_URL
NEXT_PUBLIC_BETTER_AUTH_URL= # e.g. http://localhost:3000
MONGODB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

In Google Cloud Console, add the authorized redirect URI:

```
{baseURL}/api/auth/callback/google
```

Example: `http://localhost:3000/api/auth/callback/google`

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
