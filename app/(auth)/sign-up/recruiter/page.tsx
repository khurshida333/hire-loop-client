import type { Metadata } from "next"
import { RecruiterSignUpForm } from "@/components/auth/recruiter-sign-up-form"

export const metadata: Metadata = {
  title: "Company & Recruiter Sign Up — HireLoop",
  description: "Register your company on HireLoop and start hiring.",
}

export default function RecruiterSignUpPage() {
  return <RecruiterSignUpForm />
}