import type { Metadata } from "next"

import { AuthForm } from "@/components/auth/auth-form"


export const metadata: Metadata = {
  title: "Create your account — HireLoop",
  description:
    "Join HireLoop to build a profile, get matched with roles, and apply to vetted companies.",
}

export default function SignUpPage() {
  return <AuthForm mode="sign-up" />
}
