import type { Metadata } from "next"
import { AdminSignUpForm } from "@/components/auth/admin-sign-up-form"

export const metadata: Metadata = {
  title: "Admin Sign Up — HireLoop",
  description: "Create a HireLoop administrator account.",
}

export default function AdminSignUpPage() {
  return <AdminSignUpForm />
}