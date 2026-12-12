"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  Code2,
  Globe,
  Loader2,
  MapPin,
  MoreVertical,
  Pencil,
  Plus,
  Search,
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
  if (job.minSalary != null && job.maxSalary != null) {
    return `€${job.minSalary} – €${job.maxSalary} / ${job.frequency.replace(/^per\s+/i, "")}`
  }
  if (job.minSalary != null) {
    return `From €${job.minSalary} / ${job.frequency.replace(/^per\s+/i, "")}`
  }
  if (job.maxSalary != null) {
    return `Up to €${job.maxSalary} / ${job.frequency.replace(/^per\s+/i, "")}`
  }
  return "Negotiable"
}

function parseDeadlineDate(deadline?: string | null): Date | null {
  if (!deadline) return null
  const trimmed = deadline.trim()
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed)
  const date = slashMatch
    ? new Date(
        Number(slashMatch[3]),
        Number(slashMatch[1]) - 1,
        Number(slashMatch[2])
      )
    : new Date(trimmed)

  return Number.isNaN(date.getTime()) ? null : date
}

function formatDeadline(deadline?: string | null): string {
  if (!deadline) return "No deadline"
  const date = parseDeadlineDate(deadline)
  if (!date) return deadline.trim()

  const dayStr = String(date.getDate()).padStart(2, "0")
  const monthStr = date.toLocaleString("en-US", { month: "short" })
  const yearStr = date.getFullYear()

  return `${dayStr} ${monthStr}, ${yearStr}`
}

type StatusFilter = "All" | "Active" | "Expired"
type SortOption = "status" | "newest" | "deadline" | "applicants"

export default function ManageJobsPage() {
  const router = useRouter()
  const [jobs, setJobs] = useState<JobRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingDeleteJob, setPendingDeleteJob] = useState<JobRecord | null>(
    null
  )

  const [isDeleting, setIsDeleting] = useState(false)

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All")
  const [sortBy, setSortBy] = useState<SortOption>("status")

  async function loadJobs() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchJobs()
      setJobs(data)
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
        const data = await fetchJobs()
        if (!active) return
        setJobs(data)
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
  }, [])
  useEffect(() => {
    if (!pendingDeleteJob) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isDeleting) {
        setPendingDeleteJob(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [pendingDeleteJob, isDeleting])

  async function handleConfirmDelete() {
    if (!pendingDeleteJob || isDeleting) return
    const target = pendingDeleteJob
    setIsDeleting(true)
    setError(null)
    try {
      await deleteJob(target._id)
      setJobs((prev) => prev.filter((job) => job._id !== target._id))
      setPendingDeleteJob(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete job")
    } finally {
      setIsDeleting(false)
    }
  }

  const activeCount = useMemo(
    () => jobs.filter((job) => isJobActive(job)).length,
    [jobs]
  )
  const expiredCount = jobs.length - activeCount

  const visibleJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    const filtered = jobs.filter((job) => {
      const active = isJobActive(job)
      if (statusFilter === "Active" && !active) return false
      if (statusFilter === "Expired" && active) return false

      if (!q) return true
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      )
    })

    if (sortBy === "applicants") {
      return [...filtered].sort(
        (a, b) => (b.applicantsCount ?? 0) - (a.applicantsCount ?? 0)
      )
    }

    if (sortBy === "deadline") {
      return [...filtered].sort((a, b) => {
        const da = parseDeadlineDate(a.deadline)?.getTime() ?? Infinity
        const db = parseDeadlineDate(b.deadline)?.getTime() ?? Infinity
        return da - db
      })
    }
    if (sortBy === "status") {
      return [...filtered].sort((a, b) => {
        const rankA = isJobActive(a) ? 0 : 1
        const rankB = isJobActive(b) ? 0 : 1
        return rankA - rankB
      })
    }
    return filtered
  }, [jobs, searchQuery, statusFilter, sortBy])

  const filterTabs: { label: StatusFilter; count: number }[] = [
    { label: "All", count: jobs.length },
    { label: "Active", count: activeCount },
    { label: "Expired", count: expiredCount },
  ]

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1260px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-[#71717a]">
              <span>Manage Jobs</span>
              <ChevronRight className="size-3.5" />
              <span className="font-medium text-[#818cf8]">
                Job Listings &amp; Postings
              </span>
            </nav>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Manage Job Posts
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Review live listings, monitor applicants, and update job details
              across your organization.
            </p>
          </div>

          <Link
            href="/dashboard/recruiter/add-job"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5]"
          >
            <Plus className="size-4" />
            <span>New Job Post</span>
          </Link>
        </div>

        {/* Filter Tags, Search & Sort Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.06] bg-[#111216] p-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterTabs.map((tab) => {
              const selected = statusFilter === tab.label
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setStatusFilter(tab.label)}
                  className={
                    selected
                      ? "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#5c53fe]/60 bg-[#5c53fe]/15 px-3 text-xs font-semibold text-white transition-colors"
                      : "inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-[#18191f] px-3 text-xs font-medium text-[#8e929b] transition-colors hover:border-white/15 hover:text-white"
                  }
                >
                  <span>{tab.label}</span>
                  <span
                    className={
                      selected
                        ? "py-0.2 rounded bg-[#5c53fe]/30 px-1.5 text-[10px] font-semibold text-[#c7d2fe]"
                        : "py-0.2 rounded bg-white/[0.05] px-1.5 text-[10px] text-[#71717a]"
                    }
                  >
                    {loading ? "—" : tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[#71717a]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, company, dept..."
                className="h-8 w-full rounded-lg border border-white/[0.06] bg-[#18191f] pr-3 pl-8.5 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
              />
            </div>

            <div className="relative">
              <select
                aria-label="Sort job posts"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-8 w-full appearance-none rounded-lg border border-white/[0.06] bg-[#18191f] pr-8 pl-3 text-xs font-medium text-white transition-colors outline-none focus:border-[#5c53fe]/70 sm:w-auto"
              >
                <option value="status">Sort by Status</option>
                <option value="newest">Latest</option>
                <option value="deadline">Oldest</option>
                <option value="applicants">Popular</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
            </div>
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
              onClick={loadJobs}
              className="underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Listings Table */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-5 py-3.5">Job Title &amp; Dept</th>
                  <th className="px-5 py-3.5">Company &amp; Location</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Compensation</th>
                  <th className="px-5 py-3.5">Applicants</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading jobs from database...
                      </span>
                    </td>
                  </tr>
                ) : visibleJobs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      {jobs.length === 0 ? (
                        <>
                          No job posts found. Click{" "}
                          <Link
                            href="/dashboard/recruiter/add-job"
                            className="font-semibold text-[#818cf8] hover:underline"
                          >
                            New Job Post
                          </Link>{" "}
                          to publish your first role.
                        </>
                      ) : (
                        `No ${statusFilter === "All" ? "" : statusFilter.toLowerCase() + " "}job posts match your current filter.`
                      )}
                    </td>
                  </tr>
                ) : (
                  visibleJobs.map((job) => {
                    const LocationIcon = job.isRemote ? Globe : MapPin
                    const active = isJobActive(job)
                    const statusLabel = active ? "Active" : "Expired"
                    const detailsHref = `/dashboard/recruiter/jobs/${job._id}`

                    return (
                      <tr
                        key={job._id}
                        role="link"
                        tabIndex={0}
                        onClick={() => router.push(detailsHref)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            router.push(detailsHref)
                          }
                        }}
                        className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1e293b] text-[#60a5fa]">
                              <Code2 className="size-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-white">
                                {job.title}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#60a5fa]">
                                {job.category}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-[#e4e4e7]">
                            {job.companyName}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#71717a]">
                            <LocationIcon className="size-3 shrink-0" />
                            <span>{job.location}</span>
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full border border-white/[0.08] bg-[#1a1c23] px-2.5 py-0.5 text-[11px] font-medium text-[#d4d4d8]">
                            {job.jobType}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-semibold text-white">
                          {formatCompensation(job)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="inline-flex items-center gap-1.5 font-medium text-[#a5b4fc]">
                            <Users className="size-3.5 text-[#818cf8]" />
                            <span>{job.applicantsCount ?? 0} Candidates</span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {active ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                              <span className="size-1.5 rounded-full bg-emerald-400" />
                              {statusLabel}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#71717a]">
                              <span className="size-1.5 rounded-full bg-[#71717a]" />
                              {statusLabel}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-[#d4d4d8]">
                            {formatDeadline(job.deadline)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#71717a]">
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Saved"}
                          </p>
                        </td>

                        <td
                          className="px-5 py-4"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/dashboard/recruiter/jobs/${job._id}/edit`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#5c53fe]/30 bg-[#5c53fe]/15 px-3 text-[11px] font-semibold text-[#a5b4fc] transition-colors hover:bg-[#5c53fe]/25"
                            >
                              <Pencil className="size-3" />
                              <span>Update</span>
                            </Link>

                            <button
                              type="button"
                              disabled={
                                isDeleting && pendingDeleteJob?._id === job._id
                              }
                              onClick={(e) => {
                                e.stopPropagation()
                                setError(null)
                                setPendingDeleteJob(job)
                              }}
                              aria-label={`Delete ${job.title}`}
                              className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#8e929b] transition-colors hover:border-red-500/30 hover:text-red-400 disabled:opacity-50"
                            >
                              {isDeleting &&
                              pendingDeleteJob?._id === job._id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => e.stopPropagation()}
                              aria-label="More actions"
                              className="flex size-7 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.05] hover:text-white"
                            >
                              <MoreVertical className="size-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {pendingDeleteJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-job-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setPendingDeleteJob(null)}
              aria-label="Close delete confirmation"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-white disabled:pointer-events-none disabled:opacity-40"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                <Trash2 className="size-4" />
              </div>
              <div>
                <h2
                  id="delete-job-title"
                  className="text-base font-semibold text-white"
                >
                  Delete Job Post?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#8e929b]">
                  Are you sure you want to permanently remove{" "}
                  <span className="font-semibold text-white">
                    {pendingDeleteJob.title}
                  </span>{" "}
                  at{" "}
                  <span className="font-medium text-[#d4d4d8]">
                    {pendingDeleteJob.companyName}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteJob(null)}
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