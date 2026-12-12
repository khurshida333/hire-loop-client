"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Loader2,
  MapPin,
  Send,
  Wallet,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { fetchJobs, isJobActive, type JobRecord } from "@/lib/jobs-api"
import {
  fetchSavedJobs,
  fetchSeekerApplications,
  removeSavedJob,
  type SavedJobRecord,
} from "@/lib/seeker-api"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000"

function formatCompensation(job: JobRecord) {
  const unit = job.frequency ? job.frequency.replace(/^per\s+/i, "") : "hr"
  if (job.minSalary != null && job.maxSalary != null) {
    return `€${job.minSalary} – €${job.maxSalary} / ${unit}`
  }
  if (job.minSalary != null) {
    return `From €${job.minSalary} / ${unit}`
  }
  if (job.maxSalary != null) {
    return `Up to €${job.maxSalary} / ${unit}`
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

async function saveJobBookmark(payload: {
  userId?: string | null
  jobId: string
  title: string
  company: string
  category: string
  location: string
  compensation: string
}): Promise<SavedJobRecord> {
  const res = await fetch(`${API_BASE}/saved-jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || "Failed to save job")
  }
  return data
}

function SeekerJobDetailsContent({ jobId }: { jobId: string }) {
  const { data: session } = useSession()

  const [job, setJob] = useState<JobRecord | null>(null)
  const [savedRecord, setSavedRecord] = useState<SavedJobRecord | null>(null)
  const [hasApplied, setHasApplied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null)

  const [isSaving, setIsSaving] = useState(false)
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false)
  const [isSubmittingApplication, setIsSubmittingApplication] = useState(false)

  const [candidateName, setCandidateName] = useState("")
  const [candidateEmail, setCandidateEmail] = useState("")
  const [experience, setExperience] = useState("")
  const [coverNote, setCoverNote] = useState("")

  useEffect(() => {
    let active = true

    async function loadDetails() {
      setLoading(true)
      setError(null)

      try {
        const [jobsData, savedData, appsData] = await Promise.all([
          fetchJobs(),
          fetchSavedJobs(session?.user?.id).catch(() => []),
          fetchSeekerApplications({
            applicantId: session?.user?.id,
          }).catch(() => []),
        ])

        if (!active) return

        const foundJob = jobsData.find((item) => item._id === jobId) ?? null
        if (!foundJob) {
          setError("This job listing could not be found.")
        }

        setJob(foundJob)
        setSavedRecord(savedData.find((item) => item.jobId === jobId) ?? null)
        setHasApplied(appsData.some((app) => app.jobId === jobId))
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load job details."
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDetails()

    return () => {
      active = false
    }
  }, [jobId, session?.user?.id])

  async function handleToggleSave() {
    if (!job || isSaving) return
    setIsSaving(true)
    setError(null)
    setBannerMessage(null)

    try {
      if (savedRecord) {
        await removeSavedJob(savedRecord._id)
        setSavedRecord(null)
        setBannerMessage(`Removed "${job.title}" from Saved Jobs.`)
      } else {
        const created = await saveJobBookmark({
          userId: session?.user?.id ?? null,
          jobId: job._id,
          title: job.title,
          company: job.companyName,
          category: job.category,
          location: job.location,
          compensation: formatCompensation(job),
        })
        setSavedRecord(created)
        setBannerMessage(`Saved "${job.title}" to Saved Jobs.`)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update saved job."
      )
    } finally {
      setIsSaving(false)
    }
  }

  function openApplyModal() {
    setError(null)
    setBannerMessage(null)
    setCandidateName(session?.user?.name?.trim() || "")
    setCandidateEmail(session?.user?.email?.trim() || "")
    setExperience("")
    setCoverNote("")
    setIsApplyModalOpen(true)
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault()
    if (!job || isSubmittingApplication) return

    const finalName = (candidateName || session?.user?.name || "").trim()
    const finalEmail = (candidateEmail || session?.user?.email || "").trim()

    if (!finalName || !finalEmail) {
      setError("Please enter your name and email before applying.")
      return
    }

    setIsSubmittingApplication(true)
    setError(null)

    try {
      const res = await fetch(`${API_BASE}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job._id,
          applicantId: session?.user?.id ?? null,
          candidateName: finalName,
          email: finalEmail,
          role: job.title,
          department: job.category,
          location: job.location,
          experience: experience.trim() || "0 years",
          coverNote: coverNote.trim(),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application")
      }

      setHasApplied(true)
      setJob((prev) =>
        prev
          ? { ...prev, applicantsCount: (prev.applicantsCount ?? 0) + 1 }
          : prev
      )
      setBannerMessage(
        `Application submitted for "${job.title}" at ${job.companyName}.`
      )
      setIsApplyModalOpen(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application."
      )
    } finally {
      setIsSubmittingApplication(false)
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
            {error || "Job listing not found"}
          </p>
          <p className="text-xs text-[#8e929b]">
            Browse other active roles to view full job descriptions and apply.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/seeker/jobs"
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#4f46e5]"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Browse Jobs</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const active = isJobActive(job)
  const isSaved = Boolean(savedRecord)
  const responsibilities = splitLines(job.responsibilities)
  const qualifications = splitLines(job.qualifications)

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1140px] space-y-6">
        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-[#71717a]"
            >
              <Link
                href="/dashboard/seeker/jobs"
                className="transition-colors hover:text-white"
              >
                Browse Jobs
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
                  Open Position
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#71717a]">
                  <span className="size-1.5 rounded-full bg-[#71717a]" />
                  Closed / Expired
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
                  <Globe className="size-3.5 text-[#818cf8]" />
                ) : (
                  <MapPin className="size-3.5 text-[#71717a]" />
                )}
                {job.location}
                {job.isRemote ? " • Remote" : ""}
              </span>
              <span className="text-[#a5b4fc]">{job.category}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/seeker/jobs"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-[#111216] px-3.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#18191f]"
            >
              <ArrowLeft className="size-3.5" />
              <span>All Jobs</span>
            </Link>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleToggleSave}
              className={
                isSaved
                  ? "inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#5c53fe]/40 bg-[#5c53fe]/15 px-3.5 text-xs font-medium text-[#a5b4fc]"
                  : "inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-[#111216] px-3.5 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#18191f]"
              }
            >
              <Bookmark
                className={`size-3.5 ${isSaved ? "fill-current text-[#a5b4fc]" : ""}`}
              />
              <span>{isSaved ? "Saved" : "Save Job"}</span>
            </button>

            {hasApplied ? (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                <span>Applied</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={!active}
                onClick={openApplyModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="size-3.5" />
                <span>{active ? "Apply Now" : "Applications Closed"}</span>
              </button>
            )}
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

        {bannerMessage && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
            <span>{bannerMessage}</span>
            <Link
              href={
                bannerMessage.includes("Saved Jobs")
                  ? "/dashboard/seeker/saved-jobs"
                  : "/dashboard/seeker/applications"
              }
              className="font-semibold underline hover:text-white"
            >
              {bannerMessage.includes("Saved Jobs")
                ? "View Saved Jobs"
                : "View My Applications"}
            </Link>
          </div>
        )}

        {/* Quick Highlights Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Wallet className="size-3.5 text-[#818cf8]" />
              <span>Compensation</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">
              {formatCompensation(job)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Briefcase className="size-3.5 text-[#818cf8]" />
              <span>Job Type</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">{job.jobType}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-4">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <MapPin className="size-3.5 text-[#818cf8]" />
              <span>Location</span>
            </div>
            <p className="mt-2 text-sm font-bold text-white">
              {job.location}
              {job.isRemote ? " (Remote)" : ""}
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
                <span>Responsibilities</span>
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
                  {job.responsibilities || "No responsibilities listed."}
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
                  {job.qualifications || "No qualifications listed."}
                </p>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <section className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
              <h2 className="text-sm font-semibold text-white">Role Overview</h2>

              <dl className="space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Company</dt>
                  <dd className="font-medium text-white">{job.companyName}</dd>
                </div>

                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <dt className="text-[#71717a]">Category</dt>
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
                  <dt className="text-[#71717a]">Applicants</dt>
                  <dd className="font-medium text-[#a5b4fc]">
                    {job.applicantsCount ?? 0}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 pt-2">
                {!hasApplied && active && (
                  <button
                    type="button"
                    onClick={openApplyModal}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#4f46e5]"
                  >
                    <Send className="size-3.5" />
                    <span>Apply for This Role</span>
                  </button>
                )}

                <Link
                  href="/dashboard/seeker/applications"
                  className="inline-flex h-9 w-full items-center justify-center rounded-xl border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#22242d]"
                >
                  My Applications
                </Link>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {/* Apply Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSubmitApplication}
            className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white"
          >
            <div>
              <h2 className="text-lg font-semibold text-white">
                Apply for {job.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#8e929b]">
                {job.companyName} • {job.location}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Your full name"
                className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#18191f] px-3 text-xs text-white outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#18191f] px-3 text-xs text-white outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Experience
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="e.g. 2 years"
                className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#18191f] px-3 text-xs text-white outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#d4d4d8]">
                Cover Note
              </label>
              <textarea
                rows={3}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Why are you a strong fit for this role?"
                className="w-full rounded-lg border border-white/[0.08] bg-[#18191f] p-3 text-xs text-white outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsApplyModalOpen(false)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-[#d4d4d8] hover:bg-[#22242d]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingApplication}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5c53fe] px-4 text-xs font-semibold text-white hover:bg-[#4f46e5] disabled:opacity-60"
              >
                {isSubmittingApplication && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                <span>
                  {isSubmittingApplication
                    ? "Submitting..."
                    : "Submit Application"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default function SeekerJobDetailsPage() {
  const params = useParams<{ id?: string | string[] }>()
  const rawId = params?.id
  const jobId = Array.isArray(rawId) ? rawId[0] : rawId

  if (!jobId) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-[#090a0d] px-6 text-center text-white">
        <p className="text-sm font-medium text-red-300">Invalid job ID.</p>
        <Link
          href="/dashboard/seeker/jobs"
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-[#111216] px-4 text-xs font-medium text-white transition-colors hover:bg-[#18191f]"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Browse Jobs</span>
        </Link>
      </div>
    )
  }

  return <SeekerJobDetailsContent key={jobId} jobId={jobId} />
}