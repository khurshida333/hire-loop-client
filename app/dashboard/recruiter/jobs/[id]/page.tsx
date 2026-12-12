"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  Globe,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  Users,
  X,
} from "lucide-react"
import {
  deleteJob,
  fetchJobs,
  isJobActive,
  type JobRecord,
} from "@/lib/jobs-api"

function formatCompensation(job: JobRecord) {
  const unit = job.frequency?.replace(/^per\s+/i, "") || "month"
  if (job.minSalary != null && job.maxSalary != null) {
    return `€${job.minSalary.toLocaleString()} – €${job.maxSalary.toLocaleString()} / ${unit}`
  }
  if (job.minSalary != null) {
    return `From €${job.minSalary.toLocaleString()} / ${unit}`
  }
  if (job.maxSalary != null) {
    return `Up to €${job.maxSalary.toLocaleString()} / ${unit}`
  }
  return "Negotiable"
}

function formatDate(value?: string | null, fallback = "Not specified") {
  if (!value) return fallback
  const trimmed = value.trim()
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
  const parsed = slashMatch
    ? new Date(
        Number(slashMatch[3]),
        Number(slashMatch[1]) - 1,
        Number(slashMatch[2])
      )
    : new Date(trimmed)

  if (Number.isNaN(parsed.getTime())) return trimmed

  return parsed.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function splitLines(text?: string | null): string[] {
  if (!text) return []
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean)
}

export default function RecruiterJobDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const jobId = params?.id

  const [job, setJob] = useState<JobRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (!jobId) return
    let active = true

    async function loadJobDetails() {
      setLoading(true)
      setError(null)
      try {
        const allJobs = await fetchJobs()
        if (!active) return
        const found = allJobs.find((item) => item._id === jobId) ?? null
        if (!found) {
          setError("Job listing not found. It may have been removed.")
        }
        setJob(found)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load job details."
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadJobDetails()

    return () => {
      active = false
    }
  }, [jobId])

  async function handleConfirmDelete() {
    if (!job || isDeleting) return
    setIsDeleting(true)
    setError(null)
    try {
      await deleteJob(job._id)
      router.push("/dashboard/recruiter/jobs")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete job.")
      setIsDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#090a0d] px-6 text-white">
        <div className="inline-flex items-center gap-2.5 text-sm text-[#8e929b]">
          <Loader2 className="size-4 animate-spin text-[#818cf8]" />
          <span>Loading job details...</span>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-svh bg-[#090a0d] px-6 py-12 text-white lg:px-10">
        <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-8 text-center">
          <p className="text-base font-semibold text-white">
            {error ?? "Job listing not found"}
          </p>
          <p className="text-xs text-[#8e929b]">
            Return to your job listings to view active and expired posts.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/recruiter/jobs"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#4f46e5]"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Manage Jobs</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const active = isJobActive(job)
  const responsibilities = splitLines(job.responsibilities)
  const qualifications = splitLines(job.qualifications)

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1140px] space-y-6">
        {/* Top Breadcrumb & Actions */}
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
              <span className="font-medium text-[#818cf8]">{job.title}</span>
            </nav>

            <div className="mt-2.5 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {job.title}
              </h1>

              {active ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#71717a]">
                  <span className="size-1.5 rounded-full bg-[#71717a]" />
                  Expired
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8e929b]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#d4d4d8]">
                <Building2 className="size-3.5 text-[#818cf8]" />
                {job.companyName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {job.isRemote ? (
                  <Globe className="size-3.5 text-[#71717a]" />
                ) : (
                  <MapPin className="size-3.5 text-[#71717a]" />
                )}
                {job.location}
                {job.isRemote ? " (Remote)" : ""}
              </span>
              <span className="text-[#60a5fa]">{job.category}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/recruiter/jobs"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-[#111216] px-3.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#18191f]"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back</span>
            </Link>

            <Link
              href={`/dashboard/recruiter/jobs/${job._id}/edit`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5]"
            >
              <Pencil className="size-3.5" />
              <span>Update Job</span>
            </Link>

            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
            >
              <Trash2 className="size-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
          >
            {error}
          </div>
        )}

        {/* Quick Highlights Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <DollarSign className="size-3.5 text-[#818cf8]" />
              <span>Compensation</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">
              {formatCompensation(job)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Briefcase className="size-3.5 text-[#818cf8]" />
              <span>Employment Type</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">{job.jobType}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Users className="size-3.5 text-[#818cf8]" />
              <span>Total Applicants</span>
            </div>
            <p className="mt-2 text-sm font-bold text-[#a5b4fc]">
              {job.applicantsCount ?? 0} Candidates
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Calendar className="size-3.5 text-[#818cf8]" />
              <span>Application Deadline</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">
              {formatDate(job.deadline, "No deadline")}
            </p>
          </div>
        </section>

        {/* Main Details Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <section className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
              <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
                <span className="size-2 rounded-full bg-[#5c53fe]" />
                <span>Key Responsibilities</span>
              </h2>

              {responsibilities.length > 1 ? (
                <ul className="space-y-2.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {responsibilities.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#818cf8]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs leading-relaxed whitespace-pre-line text-[#d4d4d8]">
                  {job.responsibilities || "No responsibilities specified."}
                </p>
              )}
            </section>

            <section className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
              <h2 className="flex items-center gap-2.5 text-sm font-semibold text-white">
                <span className="size-2 rounded-full bg-[#5c53fe]" />
                <span>Qualifications &amp; Requirements</span>
              </h2>

              {qualifications.length > 1 ? (
                <ul className="space-y-2.5 text-xs leading-relaxed text-[#d4d4d8]">
                  {qualifications.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs leading-relaxed whitespace-pre-line text-[#d4d4d8]">
                  {job.qualifications || "No qualifications specified."}
                </p>
              )}
            </section>
          </div>

          {/* Right Sidebar Metadata */}
          <aside className="space-y-6">
            <section className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
              <h2 className="text-sm font-semibold text-white">
                Listing Summary
              </h2>

              <dl className="space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Company</dt>
                  <dd className="font-medium text-white">{job.companyName}</dd>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Department</dt>
                  <dd className="font-medium text-[#d4d4d8]">{job.category}</dd>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Work Mode</dt>
                  <dd className="font-medium text-[#d4d4d8]">
                    {job.isRemote ? "Remote Allowed" : "On-site"}
                  </dd>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Posted On</dt>
                  <dd className="inline-flex items-center gap-1 font-medium text-[#d4d4d8]">
                    <Clock className="size-3 text-[#71717a]" />
                    <span>{formatDate(job.createdAt, "Recently")}</span>
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[#71717a]">Listing ID</dt>
                  <dd className="font-mono text-[11px] text-[#8e929b]">
                    {job._id}
                  </dd>
                </div>
              </dl>

              <div className="pt-2">
                <Link
                  href="/dashboard/recruiter/applications"
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[#5c53fe]/35 bg-[#5c53fe]/15 px-4 text-xs font-semibold text-[#a5b4fc] transition-colors hover:bg-[#5c53fe]/25"
                >
                  <Users className="size-3.5" />
                  <span>View Applicants ({job.applicantsCount ?? 0})</span>
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-detail-job-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setShowDeleteModal(false)}
              aria-label="Close delete confirmation"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                <Trash2 className="size-4" />
              </div>
              <div>
                <h2
                  id="delete-detail-job-title"
                  className="text-base font-semibold text-white"
                >
                  Delete Job Post?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#8e929b]">
                  Are you sure you want to permanently remove{" "}
                  <span className="font-semibold text-white">{job.title}</span>{" "}
                  at{" "}
                  <span className="font-medium text-[#d4d4d8]">
                    {job.companyName}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteModal(false)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#22242d] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="size-3.5 animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Delete Post"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}