"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Globe,
  MapPin,
} from "lucide-react"

export type JobFormValues = {
  title: string
  companyName: string
  category: string
  jobType: "Full-time" | "Part-time" | "Contract" | "Internship"
  isRemote: boolean
  location: string
  deadline: string
  minSalary: string
  maxSalary: string
  frequency: "per hour" | "per month" | "per year"
  responsibilities: string
  qualifications: string
}

const defaultValues: JobFormValues = {
  title: "Frontend Developer",
  companyName: "HirePulse Network",
  category: "Engineering & Tech",
  jobType: "Full-time",
  isRemote: true,
  location: "New York, USA",
  deadline: "05/30/2025",
  minSalary: "25",
  maxSalary: "40",
  frequency: "per hour",
  responsibilities:
    "Showcase your commitment to delivering exceptional user interfaces and digital experiences. You will collaborate directly with systems designers and backend engineers to craft responsive, micro-interaction rich products.",
  qualifications:
    "• 3+ years of experience with React, TypeScript, and modern state architectures\n• Solid understanding of DOM performance and component-driven designs\n• Experience partnering closely with product teams and UI/UX designers",
}

const jobTypes: JobFormValues["jobType"][] = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
]

const inputSurface =
  "h-11 w-full rounded-xl border border-white/[0.06] bg-[#18191f] px-3.5 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"

export function RecruiterJobForm({
  mode,
  initialValues = defaultValues,
}: {
  mode: "create" | "edit"
  initialValues?: JobFormValues
}) {
  const router = useRouter()
  const [form, setForm] = useState<JobFormValues>(initialValues)
  const [isSaving, setIsSaving] = useState(false)

  const isCreate = mode === "create"

  function updateField<K extends keyof JobFormValues>(
    key: K,
    value: JobFormValues[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSaving(true)
    try {
      // Replace with your POST /jobs or PATCH /jobs/:id call
      router.push("/dashboard/recruiter/jobs")
      router.refresh()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10"
    >
      <div className="mx-auto max-w-[1060px] space-y-6">
        {/* Breadcrumb + Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-[#71717a]"
            >
              <Link
                href="/dashboard/recruiter/jobs"
                className="transition-colors hover:text-white"
              >
                Manage Jobs
              </Link>
              <ChevronRight className="size-3.5" />
              {isCreate ? (
                <span className="font-medium text-[#818cf8]">
                  Create New Listing
                </span>
              ) : (
                <>
                  <Link
                    href="/dashboard/recruiter/jobs"
                    className="transition-colors hover:text-white"
                  >
                    Job Listings &amp; Postings
                  </Link>
                  <ChevronRight className="size-3.5" />
                  <span className="font-medium text-white">
                    Update Job Post
                  </span>
                </>
              )}
            </nav>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isCreate ? "Post a New Job" : "Update Job Post"}
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              {isCreate
                ? "Fill in the position specifications to attract qualified talent across our network."
                : "Modify position specifications, compensation range, and candidate requirements for this listing."}
            </p>
          </div>

          {isCreate && (
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#5c53fe] px-5 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5] disabled:opacity-60"
            >
              <span>{isSaving ? "Publishing..." : "Publish Job"}</span>
              <ArrowRight className="size-3.5" />
            </button>
          )}
        </div>

        {/* Section 1: Basic Information */}
        <section className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
          <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <span className="size-2 rounded-full bg-[#5c53fe]" />
            <span>1. Basic Information</span>
          </h2>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#d4d4d8]">
              Job Title <span className="text-[#818cf8]">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Frontend Developer"
              className={inputSurface}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Company Name <span className="text-[#818cf8]">*</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) => updateField("companyName", e.target.value)}
                  placeholder="HirePulse Network"
                  className={`${inputSurface} pl-10`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Job Category <span className="text-[#818cf8]">*</span>
              </label>
              <div className="relative">
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className={`${inputSurface} appearance-none pr-10`}
                >
                  <option value="Engineering & Tech">Engineering &amp; Tech</option>
                  <option value="Design & Creative">Design &amp; Creative</option>
                  <option value="Product & Strategy">Product &amp; Strategy</option>
                  <option value="Marketing & Growth">Marketing &amp; Growth</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#d4d4d8]">
              Job Type <span className="text-[#818cf8]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {jobTypes.map((type) => {
                const active = form.jobType === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField("jobType", type)}
                    className={
                      active
                        ? "h-10 rounded-xl border border-[#5c53fe]/60 bg-[#5c53fe]/12 text-xs font-semibold text-white transition-colors"
                        : "h-10 rounded-xl border border-white/[0.06] bg-[#18191f] text-xs font-medium text-[#8e929b] transition-colors hover:border-white/15 hover:text-white"
                    }
                  >
                    {type}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Section 2: Location, Compensation & Timeline */}
        <section className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
          <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <span className="size-2 rounded-full bg-[#5c53fe]" />
            <span>2. Location, Compensation &amp; Timeline</span>
          </h2>

          {/* Remote Toggle Row */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.05] bg-[#18191f] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#5c53fe]/15 text-[#818cf8]">
                <Globe className="size-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Remote Work Allowed (isRemote)
                </p>
                <p className="text-[11px] text-[#71717a]">
                  Enable worldwide or distributed candidate applications
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={form.isRemote}
              onClick={() => updateField("isRemote", !form.isRemote)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                form.isRemote ? "bg-[#5c53fe]" : "bg-[#27272a]"
              }`}
            >
              <span
                className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                  form.isRemote ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#d4d4d8]">
                  Job Location (location)
                </label>
                <span className="text-[11px] text-[#71717a]">Required</span>
              </div>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="New York, USA"
                  className={`${inputSurface} pl-10`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Application Deadline (deadline)
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
                <input
                  type="text"
                  value={form.deadline}
                  onChange={(e) => updateField("deadline", e.target.value)}
                  placeholder="05/30/2025"
                  className={`${inputSurface} pl-10`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Min Salary / Rate
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs text-[#71717a]">
                  €
                </span>
                <input
                  type="number"
                  value={form.minSalary}
                  onChange={(e) => updateField("minSalary", e.target.value)}
                  className={`${inputSurface} pl-8`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Max Salary / Rate
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs text-[#71717a]">
                  €
                </span>
                <input
                  type="number"
                  value={form.maxSalary}
                  onChange={(e) => updateField("maxSalary", e.target.value)}
                  className={`${inputSurface} pl-8`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Frequency
              </label>
              <div className="relative">
                <select
                  value={form.frequency}
                  onChange={(e) =>
                    updateField(
                      "frequency",
                      e.target.value as JobFormValues["frequency"]
                    )
                  }
                  className={`${inputSurface} appearance-none pr-10`}
                >
                  <option value="per hour">per hour</option>
                  <option value="per month">per month</option>
                  <option value="per year">per year</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Responsibilities & Requirements */}
        <section className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
          <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <span className="size-2 rounded-full bg-[#5c53fe]" />
            <span>3. Responsibilities &amp; Requirements</span>
          </h2>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#d4d4d8]">
              Key Responsibilities <span className="text-[#818cf8]">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={form.responsibilities}
              onChange={(e) => updateField("responsibilities", e.target.value)}
              className="w-full rounded-xl border border-white/[0.06] bg-[#18191f] p-3.5 text-xs leading-relaxed text-[#e4e4e7] placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#d4d4d8]">
              Qualifications &amp; Requirements{" "}
              <span className="text-[#818cf8]">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={form.qualifications}
              onChange={(e) => updateField("qualifications", e.target.value)}
              className="w-full rounded-xl border border-white/[0.06] bg-[#18191f] p-3.5 text-xs leading-relaxed text-[#e4e4e7] placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
            />
          </div>
        </section>

        {!isCreate && (
          <div>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#5c53fe] px-5 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5] disabled:opacity-60"
            >
              <span>{isSaving ? "Updating..." : "Update Job"}</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        )}
      </div>
    </form>
  )
}