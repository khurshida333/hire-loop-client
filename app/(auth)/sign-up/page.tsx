import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { AuthAside } from "@/components/auth/auth-aside"

export const metadata: Metadata = {
  title: "Create your account — HireLoop",
  description:
    "Choose your HireLoop account type to get started as a job seeker, company recruiter, or administrator.",
}

const roles = [
  {
    href: "/sign-up/seeker",
    title: "Job Seeker",
    subtitle: "Find roles & build your auto-resume",
    description:
      "Create your candidate profile once, get matched with vetted companies, and auto-generate a resume anytime.",
    icon: SearchIcon,
  },
  {
    href: "/sign-up/recruiter",
    title: "Recruiter / Company",
    subtitle: "Register your company & hire talent",
    description:
      "Set up your organization profile, publish job openings, and manage applicants from one hiring workspace.",
    icon: BriefcaseBusinessIcon,
  },
  {
    href: "/sign-up/admin",
    title: "Admin",
    subtitle: "Manage platform operations",
    description:
      "Oversee users, companies, job approvals, and subscription revenue across HireLoop.",
    icon: ShieldCheckIcon,
  },
] as const

export default function SignUpChoicePage() {
  return (
    <main className="relative isolate min-h-[calc(100svh-88px)] overflow-hidden bg-[#010103] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-64 left-1/3 h-[38rem] w-[60rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(92,83,254,0.2),transparent)] blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14 lg:px-8 lg:pt-14 xl:px-[60px]">
        <section className="mx-auto w-full max-w-lg lg:mx-0">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1 text-sm text-brand">
              Get started
            </span>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              How will you use HireLoop?
            </h1>
            <p className="mt-3 text-base leading-relaxed text-white/60">
              Select an account type so we can tailor your onboarding and
              dashboard.
            </p>

            <div className="mt-7 space-y-3.5">
              {roles.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-brand/60 hover:bg-brand/10"
                  >
                    <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-brand transition-colors group-hover:border-brand/40 group-hover:bg-brand/15">
                      <Icon className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-white">
                          {item.title}
                        </h2>
                        <ArrowRightIcon className="size-4 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                      </div>
                      <p className="text-xs font-medium text-brand/90">
                        {item.subtitle}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>

            <p className="mt-6 text-center text-sm text-white/50">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-brand transition-colors hover:text-brand-hover"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <AuthAside />
      </div>
    </main>
  )
}