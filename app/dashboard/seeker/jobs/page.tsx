"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Globe,
  Loader2,
  MapPin,
  Search,
  Send,
  Wallet,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { fetchJobs, isJobActive, type JobRecord } from "@/lib/jobs-api"
import {
  applyToJob,
  fetchSavedJobs,
  fetchSeekerApplications,
  removeSavedJob,
  type SavedJobRecord,
} from "@/lib/seeker-api"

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

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000"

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

export default function SeekerJobsPage() {
  const { data: session } = useSession()

  const [jobs, setJobs] = useState<JobRecord[]>([])
  const [savedJobs, setSavedJobs] = useState<SavedJobRecord[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("All")
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null)
  const [savingJobId, setSavingJobId] = useState<string | null>(null)

  // Optional modal/drawer quick-apply fields if session name/email aren't populated
  const [activeApplyJob, setActiveApplyJob] = useState<JobRecord | null>(null)
  const [candidateName, setCandidateName] = useState("")
  const [candidateEmail, setCandidateEmail] = useState("")
  const [experience, setExperience] = useState("")
  const [coverNote, setCoverNote] = useState("")

  async function loadAll() {
    setLoading(true)
    setError(null)

    try {
      const [jobsData, savedData, appsData] = await Promise.all([
        fetchJobs({ status: "Active" }),
        fetchSavedJobs(session?.user?.id).catch(() => []),
        fetchSeekerApplications({
          applicantId: session?.user?.id,
        }).catch(() => []),
      ])
      setJobs(jobsData)
      setSavedJobs(savedData)
      setAppliedJobIds(appsData.map((a) => a.jobId))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    async function init() {
      try {
        const [jobsData, savedData, appsData] = await Promise.all([
          fetchJobs({ status: "Active" }),
          fetchSavedJobs(session?.user?.id).catch(() => []),
          fetchSeekerApplications({
            applicantId: session?.user?.id,
          }).catch(() => []),
        ])
        if (!active) return
        setJobs(jobsData)
        setSavedJobs(savedData)
        setAppliedJobIds(appsData.map((a) => a.jobId))
        setError(null)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load jobs")
      } finally {
        if (active) setLoading(false)
      }
    }

    void init()

    return () => {
      active = false
    }
  }, [session?.user?.id])

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return jobs.filter((job) => {
      if (!isJobActive(job)) return false
      const matchesType = selectedType === "All" || job.jobType === selectedType
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q)
      return matchesType && matchesSearch
    })
  }, [jobs, searchQuery, selectedType])

  function findSavedRecord(jobId: string) {
    return savedJobs.find((s) => s.jobId === jobId)
  }

  async function handleToggleSave(job: JobRecord) {
    if (savingJobId) return
    setSavingJobId(job._id)
    setError(null)
    setBannerMessage(null)

    try {
      const existing = findSavedRecord(job._id)
      if (existing) {
        await removeSavedJob(existing._id)
        setSavedJobs((prev) => prev.filter((item) => item._id !== existing._id))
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
        setSavedJobs((prev) => [created, ...prev])
        setBannerMessage(`Saved "${job.title}" to Saved Jobs.`)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update saved job"
      )
    } finally {
      setSavingJobId(null)
    }
  }

  function openApplyModal(job: JobRecord) {
    setError(null)
    setBannerMessage(null)
    setCandidateName(session?.user?.name?.trim() || "")
    setCandidateEmail(session?.user?.email?.trim() || "")
    setExperience("")
    setCoverNote("")
    setActiveApplyJob(job)
  }

  async function handleConfirmApply(e: React.FormEvent) {
    e.preventDefault()
    if (!activeApplyJob || applyingJobId) return

    const finalName = (candidateName || session?.user?.name || "").trim()
    const finalEmail = (candidateEmail || session?.user?.email || "").trim()

    if (!finalName || !finalEmail) {
      setError("Please enter your name and email to submit your application.")
      return
    }

    setApplyingJobId(activeApplyJob._id)
    setError(null)

    try {
      const res = await fetch(`${API_BASE}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: activeApplyJob._id,
          applicantId: session?.user?.id ?? null,
          candidateName: finalName,
          email: finalEmail,
          role: activeApplyJob.title,
          department: activeApplyJob.category,
          location: activeApplyJob.location,
          experience: experience.trim() || "0 years",
          coverNote: coverNote.trim(),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit application")
      }

      setAppliedJobIds((prev) =>
        prev.includes(activeApplyJob._id) ? prev : [...prev, activeApplyJob._id]
      )
      setJobs((prev) =>
        prev.map((j) =>
          j._id === activeApplyJob._id
            ? { ...j, applicantsCount: (j.applicantsCount ?? 0) + 1 }
            : j
        )
      )
      setBannerMessage(
        `Applied to "${activeApplyJob.title}" at ${activeApplyJob.companyName}.`
      )
      setActiveApplyJob(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application"
      )
    } finally {
      setApplyingJobId(null)
    }
  }

  return (
    <div className="min-h-svh bg-[#090a0d] text-white">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search role, company, location, or category..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
          />
        </div>

        <Link
          href="/dashboard/seeker/applications"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111216] px-3 text-xs font-medium text-white transition-colors hover:bg-[#18191f]"
        >
          <span>My Applications</span>
          <span className="rounded bg-[#5c53fe]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#a5b4fc]">
            {appliedJobIds.length}
          </span>
        </Link>
      </header>

      <div className="mx-auto max-w-[1220px] space-y-6 px-6 py-8 lg:px-10">
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Browse Open Jobs
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Explore live positions posted by recruiters and submit your
              application.
            </p>
          </div>

          {/* Job Type Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["All", "Full-time", "Part-time", "Contract", "Internship"].map(
              (type) => {
                const active = selectedType === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={
                      active
                        ? "h-8 rounded-lg bg-white px-3 text-xs font-semibold text-[#090a0d]"
                        : "h-8 rounded-lg border border-white/[0.06] bg-[#111216] px-3 text-xs font-medium text-[#8e929b] transition-colors hover:border-white/15 hover:text-white"
                    }
                  >
                    {type}
                  </button>
                )
              }
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadAll}
              className="underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {bannerMessage && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
            <span>{bannerMessage}</span>
            {bannerMessage.includes("Saved Jobs") ? (
              <Link
                href="/dashboard/seeker/saved-jobs"
                className="font-semibold underline hover:text-white"
              >
                View Saved Jobs
              </Link>
            ) : (
              <Link
                href="/dashboard/seeker/applications"
                className="font-semibold underline hover:text-white"
              >
                View My Applications
              </Link>
            )}
          </div>
        )}

        {/* Job Cards List */}
        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-white/[0.06] bg-[#111216] py-16 text-sm text-[#8e929b]">
            <Loader2 className="mr-2 size-4 animate-spin text-[#818cf8]" />
            Loading open jobs...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] px-6 py-16 text-center">
            <Briefcase className="mx-auto size-6 text-[#71717a]" />
            <p className="mt-3 text-sm font-semibold text-white">
              No matching job posts found
            </p>
            <p className="mt-1 text-xs text-[#71717a]">
              {jobs.length === 0
                ? "Recruiters haven't published any jobs yet."
                : "Try clearing your search or changing the job type filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const isApplied = appliedJobIds.includes(job._id)
              const isSaved = Boolean(findSavedRecord(job._id))
              const detailsHref = `/dashboard/seeker/jobs/${job._id}`

              return (
                <article
                  key={job._id}
                  className="rounded-2xl border border-white/[0.06] bg-[#111216] p-6 transition-colors hover:border-white/[0.12]"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-white">
                          <Link
                            href={detailsHref}
                            className="transition-colors hover:text-[#a5b4fc] hover:underline"
                          >
                            {job.title}
                          </Link>
                        </h2>
                        <span className="rounded border border-white/[0.08] bg-[#18191f] px-2 py-0.5 text-[11px] font-medium text-[#d4d4d8]">
                          {job.companyName}
                        </span>
                        <span className="rounded-full border border-[#5c53fe]/30 bg-[#5c53fe]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#a5b4fc]">
                          {job.jobType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#a1a1aa]">
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-[#18191f] px-2.5 py-1 text-[11px]">
                          {job.isRemote ? (
                            <Globe className="size-3 text-[#818cf8]" />
                          ) : (
                            <MapPin className="size-3 text-[#71717a]" />
                          )}
                          {job.location}
                          {job.isRemote ? " • Remote" : ""}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-[#18191f] px-2.5 py-1 text-[11px]">
                          <Wallet className="size-3 text-[#71717a]" />
                          {formatCompensation(job)}
                        </span>

                        {job.deadline && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-[#18191f] px-2.5 py-1 text-[11px]">
                            <Calendar className="size-3 text-[#71717a]" />
                            Deadline: {job.deadline}
                          </span>
                        )}
                      </div>

                      {job.responsibilities && (
                        <p className="max-w-3xl text-xs leading-relaxed text-[#8e929b]">
                          {job.responsibilities}
                        </p>
                      )}

                      {job.qualifications && (
                        <p className="max-w-3xl text-[11px] leading-relaxed whitespace-pre-line text-[#71717a]">
                          {job.qualifications}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2.5">
                      <Link
                        href={detailsHref}
                        className="inline-flex h-9 items-center rounded-lg border border-white/[0.08] bg-[#18191f] px-3 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#22242d]"
                      >
                        Details
                      </Link>

                      <button
                        type="button"
                        disabled={savingJobId === job._id}
                        onClick={() => handleToggleSave(job)}
                        aria-label={isSaved ? "Unsave job" : "Save job"}
                        className={
                          isSaved
                            ? "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#5c53fe]/40 bg-[#5c53fe]/15 px-3 text-xs font-medium text-[#a5b4fc]"
                            : "inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#18191f] px-3 text-xs font-medium text-[#d4d4d8] transition-colors hover:bg-[#22242d]"
                        }
                      >
                        <Bookmark
                          className={`size-3.5 transition-transform ${
                            isSaved
                              ? "scale-105 fill-current text-[#a5b4fc]"
                              : ""
                          }`}
                        />
                        <span>{isSaved ? "Saved" : "Save"}</span>
                      </button>

                      {isApplied ? (
                        <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="size-3.5" />
                          <span>Applied</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openApplyModal(job)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5c53fe] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5]"
                        >
                          <Send className="size-3.5" />
                          <span>Apply Now</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {activeApplyJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleConfirmApply}
            className="w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white"
          >
            <div>
              <h2 className="text-lg font-semibold text-white">
                Apply for {activeApplyJob.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#8e929b]">
                {activeApplyJob.companyName} • {activeApplyJob.location}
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
                placeholder="e.g. 3 years"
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
                onClick={() => setActiveApplyJob(null)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-[#d4d4d8] hover:bg-[#22242d]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={applyingJobId === activeApplyJob._id}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5c53fe] px-4 text-xs font-semibold text-white hover:bg-[#4f46e5] disabled:opacity-60"
              >
                {applyingJobId === activeApplyJob._id && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                <span>
                  {applyingJobId === activeApplyJob._id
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