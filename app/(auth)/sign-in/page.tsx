import type { Metadata } from "next"

import { AuthForm } from "@/components/auth/auth-form"

export const metadata: Metadata = {
  title: "Sign in — HireLoop",
  description:
    "Sign in to HireLoop to track applications and find your next role.",
}

export default function SignInPage() {
  return <AuthForm mode="sign-in" />
}
