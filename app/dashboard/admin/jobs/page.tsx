"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  Briefcase,
  ChevronDown,
  Clock,
  Eye,
  Loader2,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react"
import {
  deleteJob,
  fetchJobs,
  isJobActive,
  type JobRecord,
} from "@/lib/jobs-api"

function getCompanyInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "JB"
}

function formatDatePosted(value?: string) {
  if (!value) return "Recently"
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return "Recently"
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<JobRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Closed">(
    "All"
  )
  const [categoryFilter, setCategoryFilter] = useState<string>("All")

  const [inspectedJob, setInspectedJob] = useState<JobRecord | null>(null)
  const [pendingDeleteJob, setPendingDeleteJob] = useState<JobRecord | null>(
    null
  )
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadAdminJobs() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchJobs()
        if (!active) return
        setJobs(data)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load jobs")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadAdminJobs()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!pendingDeleteJob && !inspectedJob) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (pendingDeleteJob && !isDeleting) {
          setPendingDeleteJob(null)
        } else if (inspectedJob) {
          setInspectedJob(null)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [pendingDeleteJob, inspectedJob, isDeleting])

  const activeJobsCount = useMemo(
    () => jobs.filter((job) => isJobActive(job)).length,
    [jobs]
  )
  const closedJobsCount = jobs.length - activeJobsCount

  const totalApplications = useMemo(
    () => jobs.reduce((sum, job) => sum + (job.applicantsCount ?? 0), 0),
    [jobs]
  )

  const categories = useMemo(() => {
    const set = new Set(jobs.map((j) => j.category).filter(Boolean))
    return ["All", ...Array.from(set)]
  }, [jobs])

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return jobs.filter((job) => {
      const active = isJobActive(job)
      if (statusFilter === "Active" && !active) return false
      if (statusFilter === "Closed" && active) return false
      if (categoryFilter !== "All" && job.category !== categoryFilter) {
        return false
      }
      if (!q) return true
      return (
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q) ||
        job._id.toLowerCase().includes(q)
      )
    })
  }, [jobs, searchQuery, statusFilter, categoryFilter])

  async function handleConfirmDelete() {
    if (!pendingDeleteJob || isDeleting) return
    const target = pendingDeleteJob
    setIsDeleting(true)
    setError(null)
    try {
      await deleteJob(target._id)
      setJobs((prev) => prev.filter((item) => item._id !== target._id))
      if (inspectedJob?._id === target._id) {
        setInspectedJob(null)
      }
      setFeedback(`Deleted job post "${target.title}".`)
      setPendingDeleteJob(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete job post")
    } finally {
      setIsDeleting(false)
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
            placeholder="Search jobs, companies, categories, or IDs..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
          />
        </div>

        <span className="rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-xs font-medium text-[#d4d4d8]">
          Admin Console
        </span>
      </header>

      <div className="mx-auto max-w-[1260px] space-y-6 px-6 py-8 lg:px-10">
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Manage Jobs
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Oversee all active listings and expired/closed job posts across the
              platform.
            </p>
          </div>

          <Link
            href="/dashboard/recruiter/add-job"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-[#e4e4e7]"
          >
            <Plus className="size-3.5" />
            <span>Create Job</span>
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[#8e929b]">
              Status
            </label>
            <div className="relative">
              <select
                aria-label="Filter jobs by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "All" | "Active" | "Closed"
                  )
                }
                className="h-9 appearance-none rounded-lg border border-white/10 bg-[#111216] pr-8 pl-3.5 text-xs font-medium text-white outline-none transition-colors focus:border-[#5c53fe]/70"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Closed">Closed / Expired</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[#8e929b]">
              Category
            </label>
            <div className="relative">
              <select
                aria-label="Filter jobs by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-9 appearance-none rounded-lg border border-white/10 bg-[#111216] pr-8 pl-3.5 text-xs font-medium text-white outline-none transition-colors focus:border-[#5c53fe]/70"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
            </div>
          </div>

          <div className="inline-flex h-9 items-center rounded-lg border border-white/[0.08] bg-[#111216] p-0.5 text-xs">
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === "Active" ? "All" : "Active"))
              }
              className={
                statusFilter === "Active"
                  ? "h-full rounded-md bg-white/[0.1] px-3 font-semibold text-white"
                  : "h-full rounded-md px-3 font-medium text-[#8e929b] transition-colors hover:text-white"
              }
            >
              Active ({loading ? "—" : activeJobsCount})
            </button>
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === "Closed" ? "All" : "Closed"))
              }
              className={
                statusFilter === "Closed"
                  ? "h-full rounded-md bg-white/[0.1] px-3 font-semibold text-white"
                  : "h-full rounded-md px-3 font-medium text-[#8e929b] transition-colors hover:text-white"
              }
            >
              Closed ({loading ? "—" : closedJobsCount})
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

        {feedback && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-emerald-200 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Jobs Table */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">Title</th>
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Date Posted</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading platform job listings...
                      </span>
                    </td>
                  </tr>
                ) : filteredJobs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      No job listings match the current filters.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => {
                    const active = isJobActive(job)

                    return (
                      <tr
                        key={job._id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-white">
                            {job.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-[#71717a]">
                            Ref: {job._id.slice(-8).toUpperCase()}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#18191f] text-[10px] font-semibold text-[#d4d4d8]">
                              {getCompanyInitials(job.companyName)}
                            </div>
                            <span className="font-medium text-[#e4e4e7]">
                              {job.companyName}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-md border border-white/[0.08] bg-[#18191f] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8]">
                            {job.category}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-[#8e929b]">
                          {job.jobType}
                        </td>

                        <td className="px-6 py-4 text-[#8e929b]">
                          {formatDatePosted(job.createdAt)}
                        </td>

                        <td className="px-6 py-4">
                          {active ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                              <span className="size-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#8e929b]">
                              <span className="size-1.5 rounded-full bg-[#8e929b]" />
                              Closed
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setInspectedJob(job)}
                              aria-label={`Inspect ${job.title}`}
                              className="flex size-8 items-center justify-center rounded-lg text-[#8e929b] transition-colors hover:bg-white/[0.06] hover:text-white"
                            >
                              <Eye className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setError(null)
                                setPendingDeleteJob(job)
                              }}
                              aria-label={`Delete ${job.title}`}
                              className="flex size-8 items-center justify-center rounded-lg text-[#8e929b] transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                            >
                              <Trash2 className="size-4" />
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
        </section>

        {/* Summary Metric Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <TrendingUp className="size-3.5 text-[#8e929b]" />
              <span>Active Listing Ratio</span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-white">
              {jobs.length > 0
                ? `${Math.round((activeJobsCount / jobs.length) * 100)}%`
                : "0%"}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-emerald-400">
              {activeJobsCount} active of {jobs.length} total posts
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Clock className="size-3.5 text-[#8e929b]" />
              <span>Expired / Closed Posts</span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-white">
              {closedJobsCount}
            </p>
            <p className="mt-1.5 text-[11px] text-[#8e929b]">
              Automatically hidden from job seekers
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center gap-2 text-xs text-[#8e929b]">
              <Briefcase className="size-3.5 text-[#8e929b]" />
              <span>Total Applications</span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-white">
              {totalApplications.toLocaleString()}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-amber-400">
              Across all published roles
            </p>
          </div>
        </section>
      </div>

      {/* Job Details Modal */}
      {inspectedJob && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-lg space-y-4 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setInspectedJob(null)}
              aria-label="Close job preview"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X className="size-4" />
            </button>

            <div className="pr-8">
              <p className="text-[11px] font-medium text-[#818cf8]">
                {inspectedJob.category} • {inspectedJob.jobType}
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">
                {inspectedJob.title}
              </h2>
              <p className="text-xs text-[#8e929b]">
                {inspectedJob.companyName} • {inspectedJob.location}
              </p>
            </div>

            {inspectedJob.responsibilities && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[#d4d4d8]">
                  Responsibilities
                </h3>
                <p className="text-xs leading-relaxed text-[#8e929b]">
                  {inspectedJob.responsibilities}
                </p>
              </div>
            )}

            {inspectedJob.qualifications && (
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[#d4d4d8]">
                  Qualifications
                </h3>
                <p className="whitespace-pre-line text-xs leading-relaxed text-[#8e929b]">
                  {inspectedJob.qualifications}
                </p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setInspectedJob(null)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-white hover:bg-[#22242d]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {pendingDeleteJob && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setPendingDeleteJob(null)}
              aria-label="Close delete confirmation"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
            >
              <X className="size-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
                <Trash2 className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Delete Job Listing?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#8e929b]">
                  Remove{" "}
                  <span className="font-semibold text-white">
                    {pendingDeleteJob.title}
                  </span>{" "}
                  from {pendingDeleteJob.companyName}? This deletes it from the
                  database.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteJob(null)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-[#d4d4d8] hover:bg-[#22242d]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-60"
              >
                {isDeleting && <Loader2 className="size-3.5 animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Delete Job"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}