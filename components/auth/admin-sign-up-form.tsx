"use client"

import { SignUpShell } from "@/components/auth/sign-up-shell"

export function AdminSignUpForm() {
  return (
    <SignUpShell
      role="admin"
      eyebrow="Platform Admin"
      title="Create an admin account"
      description="Register an administrator account to manage users, job listings, and platform subscriptions."
      submitLabel="Create Admin Account"
    />
  )
}