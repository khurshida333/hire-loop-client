"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  Bell,
  Bookmark,
  ChevronDown,
  Clock,
  Loader2,
  MapPin,
  Search,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"
import {
  applyToJob,
  fetchSavedJobs,
  removeSavedJob,
  type SavedJobRecord,
} from "@/lib/seeker-api"

const categoryTabs = ["All Saved", "Design", "Engineering", "Product"] as const

export default function SavedJobsPage() {
  const { data: session } = useSession()
  const [savedJobs, setSavedJobs] = useState<SavedJobRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] =
    useState<(typeof categoryTabs)[number]>("All Saved")
  const [sortBy, setSortBy] = useState<"recent" | "title">("recent")
  const [applyingId, setApplyingId] = useState<string | null>(null)
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([])
  const [removingId, setRemovingId] = useState<string | null>(null)

  async function loadSaved() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSavedJobs(session?.user?.id)
      setSavedJobs(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load saved jobs")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    async function init() {
      try {
        const data = await fetchSavedJobs(session?.user?.id)
        if (!active) return
        setSavedJobs(data)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load saved jobs"
        )
      } finally {
        if (active) setLoading(false)
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [session?.user?.id])

  const visibleJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = savedJobs.filter((job) => {
      const matchesTab =
        activeTab === "All Saved" ||
        job.category.toLowerCase().includes(activeTab.toLowerCase())
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      return matchesTab && matchesSearch
    })

    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title))
    }
    return list
  }, [savedJobs, searchQuery, activeTab, sortBy])

  async function handleRemoveSaved(id: string) {
    if (removingId) return
    setRemovingId(id)
    setError(null)
    try {
      await removeSavedJob(id)
      setSavedJobs((prev) => prev.filter((item) => item._id !== id))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove saved job"
      )
    } finally {
      setRemovingId(null)
    }
  }

  async function handleApply(job: SavedJobRecord) {
    if (applyingId || appliedJobIds.includes(job.jobId)) return
    const candidateName = session?.user?.name?.trim() || ""
    const email = session?.user?.email?.trim() || ""

    if (!candidateName || !email) {
      setError("Please sign in with your name and email before applying.")
      return
    }

    setApplyingId(job._id)
    setError(null)
    try {
      await applyToJob({
        jobId: job.jobId,
        applicantId: session?.user?.id ?? null,
        candidateName,
        email,
        role: job.title,
        location: job.location,
      })
      setAppliedJobIds((prev) => [...prev, job.jobId])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application"
      )
    } finally {
      setApplyingId(null)
    }
  }

  return (
    <div className="min-h-svh bg-[#090a0d] text-white">
      <header className="flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jobs, companies, or skills..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="flex size-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Bell className="size-4" />
          </button>
          <Link
            href="/dashboard/seeker/settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111216] px-3 text-xs font-medium text-white transition-colors hover:bg-[#18191f]"
          >
            <Upload className="size-3.5" />
            <span>Upload Resume</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1220px] space-y-6 px-6 py-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Saved Jobs
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Manage and track your bookmarked opportunities.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <div className="min-w-[155px] rounded-xl border border-white/[0.06] bg-[#111216] px-4 py-3">
              <div className="flex items-center justify-between text-[11px] text-[#8e929b]">
                <span>Total Saved</span>
                <Bookmark className="size-3.5 text-[#818cf8]" />
              </div>
              <p className="mt-1.5 text-xl font-bold text-white">
                {loading ? "—" : savedJobs.length}
              </p>
            </div>

            <div className="min-w-[155px] rounded-xl border border-white/[0.06] bg-[#111216] px-4 py-3">
              <div className="flex items-center justify-between text-[11px] text-[#8e929b]">
                <span>Closing Soon</span>
                <Clock className="size-3.5 text-[#f59e0b]" />
              </div>
              <p className="mt-1.5 text-xl font-bold text-white">0</p>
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
              onClick={loadSaved}
              className="underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.06] pb-3.5 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categoryTabs.map((tab) => {
              const active = activeTab === tab
              const count =
                tab === "All Saved"
                  ? savedJobs.length
                  : savedJobs.filter((j) =>
                      j.category.toLowerCase().includes(tab.toLowerCase())
                    ).length
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={
                    active
                      ? "inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-[#090a0d]"
                      : "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#8e929b] transition-colors hover:bg-white/[0.04] hover:text-white"
                  }
                >
                  <span>{tab}</span>
                  <span className="text-[11px] opacity-75">({count})</span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#71717a]">Sort by:</span>
            <div className="relative">
              <select
                aria-label="Sort saved jobs"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "recent" | "title")
                }
                className="h-8 appearance-none rounded-lg border border-white/[0.08] bg-[#111216] pr-7 pl-3 text-xs font-medium text-white outline-none focus:border-[#5c53fe]"
              >
                <option value="recent">Recently Saved</option>
                <option value="title">Job Title</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-[#71717a]" />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-2xl border border-white/[0.06] bg-[#111216] py-16 text-sm text-[#8e929b]">
            <Loader2 className="mr-2 size-4 animate-spin text-[#818cf8]" />
            Loading saved jobs...
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] px-6 py-16 text-center">
            <Bookmark className="mx-auto size-6 text-[#71717a]" />
            <p className="mt-3 text-sm font-semibold text-white">
              No saved jobs yet
            </p>
            <p className="mt-1 text-xs text-[#71717a]">
              Bookmark roles while browsing to keep track of them here.
            </p>
            <Link
              href="/dashboard/seeker/jobs"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90"
            >
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleJobs.map((job) => {
              const isApplied = appliedJobIds.includes(job.jobId)
              return (
                <div
                  key={job._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-semibold text-white">
                        {job.title}
                      </h2>
                      {job.company && (
                        <span className="rounded border border-white/[0.08] bg-[#18191f] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#a1a1aa] uppercase">
                          {job.company}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {job.location && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-[#18191f] px-2.5 py-1 text-[11px] text-[#a1a1aa]">
                          <MapPin className="size-3 text-[#71717a]" />
                          {job.location}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-[#18191f] px-2.5 py-1 text-[11px] text-[#a1a1aa]">
                        <Wallet className="size-3 text-[#71717a]" />
                        {job.compensation}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span className="text-[11px] text-[#71717a]">
                      {job.createdAt
                        ? new Date(job.createdAt).toLocaleDateString()
                        : "Saved"}
                    </span>

                    <button
                      type="button"
                      disabled={removingId === job._id}
                      onClick={() => handleRemoveSaved(job._id)}
                      aria-label={`Remove ${job.title} from saved`}
                      className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#8e929b] transition-colors hover:border-red-500/30 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={applyingId === job._id || isApplied}
                      onClick={() => handleApply(job)}
                      className={
                        isApplied
                          ? "h-8 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-400"
                          : "h-8 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90 disabled:opacity-60"
                      }
                    >
                      {isApplied
                        ? "Applied"
                        : applyingId === job._id
                          ? "Applying..."
                          : "Apply Now"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}