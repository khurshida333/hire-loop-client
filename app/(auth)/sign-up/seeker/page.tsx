import type { Metadata } from "next"
import { SeekerSignUpForm } from "@/components/auth/seeker-sign-up-form"

export const metadata: Metadata = {
  title: "Job Seeker Sign Up — HireLoop",
  description: "Create your HireLoop candidate profile and auto-resume.",
}

export default function SeekerSignUpPage() {
  return <SeekerSignUpForm />
}