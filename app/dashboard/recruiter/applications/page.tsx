"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  Briefcase,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Search,
  UserCheck,
} from "lucide-react"
import {
  fetchApplications,
  updateApplicationStatus,
  type ApplicationRecord,
  type ApplicationStatus,
} from "@/lib/applications-api"

const statusFilters: ("All" | ApplicationStatus)[] = [
  "All",
  "New",
  "Reviewing",
  "Interviewing",
  "Hired",
  "Rejected",
]

const statusBadgeStyles: Record<ApplicationStatus, string> = {
  New: "border-[#3b82f6]/35 bg-[#1e3a8a]/45 text-[#93c5fd]",
  Reviewing: "border-[#d97706]/35 bg-[#78350f]/40 text-[#fbbf24]",
  Interviewing: "border-[#6366f1]/35 bg-[#312e81]/45 text-[#a5b4fc]",
  Hired: "border-emerald-500/30 bg-emerald-500/12 text-emerald-400",
  Rejected: "border-[#ef4444]/35 bg-[#7f1d1d]/40 text-[#fca5a5]",
}

const avatarPalettes = [
  "bg-[#0e3a4c] text-[#38bdf8]",
  "bg-[#1e293b] text-[#94a3b8]",
  "bg-[#27272a] text-[#e4e4e7]",
  "bg-[#231d38] text-[#a78bfa]",
]

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function getAvatarClass(seed: string) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash + seed.charCodeAt(i)) % avatarPalettes.length
  }
  return avatarPalettes[hash]
}

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<
    "All" | ApplicationStatus
  >("All")

  async function loadApplications() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchApplications()
      setApplications(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load applications"
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    async function init() {
      try {
        const data = await fetchApplications()
        if (!active) return
        setApplications(data)
        setError(null)
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load applications"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void init()

    return () => {
      active = false
    }
  }, [])

  const filteredApplications = useMemo(() => {
    return applications.filter((item) => {
      const matchesStatus =
        selectedStatus === "All" || item.status === selectedStatus
      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        item.candidateName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [applications, searchQuery, selectedStatus])

  async function handleStatusChange(id: string, nextStatus: ApplicationStatus) {
    if (updatingId) return
    const previous = applications
    setUpdatingId(id)
    setError(null)

    setApplications((prev) =>
      prev.map((item) =>
        item._id === id ? { ...item, status: nextStatus } : item
      )
    )

    try {
      const updated = await updateApplicationStatus(id, nextStatus)
      setApplications((prev) =>
        prev.map((item) => (item._id === id ? updated : item))
      )
    } catch (err) {
      setApplications(previous)
      setError(
        err instanceof Error ? err.message : "Failed to update candidate status"
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const pipelineStats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: FileText,
    },
    {
      label: "In Review / Screening",
      value: applications.filter(
        (a) => a.status === "New" || a.status === "Reviewing"
      ).length,
      icon: Clock,
    },
    {
      label: "Interview Stage",
      value: applications.filter((a) => a.status === "Interviewing").length,
      icon: Briefcase,
    },
    {
      label: "Hired Candidates",
      value: applications.filter((a) => a.status === "Hired").length,
      icon: UserCheck,
    },
  ]

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1260px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-[#71717a]"
            >
              <Link
                href="/dashboard/recruiter"
                className="transition-colors hover:text-white"
              >
                Dashboard
              </Link>
              <ChevronRight className="size-3.5" />
              <span className="font-medium text-[#818cf8]">Applications</span>
            </nav>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Candidate Applications
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Review incoming applicants, filter by hiring stage, and update
              candidate status across open roles.
            </p>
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
              onClick={loadApplications}
              className="underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {pipelineStats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5"
              >
                <div className="flex size-9 items-center justify-center rounded-xl border border-white/[0.06] bg-[#191b22] text-[#a1a1aa]">
                  <Icon className="size-4" />
                </div>
                <p className="mt-4 text-xs font-medium text-[#8e929b]">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                  {loading ? "—" : stat.value}
                </p>
              </div>
            )
          })}
        </section>

        {/* Search & Status Filter Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.06] bg-[#111216] p-4 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#71717a]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate, email, or role..."
              className="h-10 w-full rounded-xl border border-white/[0.06] bg-[#18191f] pr-3.5 pl-10 text-xs text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {statusFilters.map((status) => {
              const active = selectedStatus === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={
                    active
                      ? "h-8 rounded-lg border border-[#5c53fe]/60 bg-[#5c53fe]/15 px-3 text-xs font-semibold text-white transition-colors"
                      : "h-8 rounded-lg border border-white/[0.06] bg-[#18191f] px-3 text-xs font-medium text-[#8e929b] transition-colors hover:border-white/15 hover:text-white"
                  }
                >
                  {status}
                </button>
              )
            })}
          </div>
        </div>

        {/* Applications Table */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">Candidate</th>
                  <th className="px-6 py-3.5">Applied Role</th>
                  <th className="px-6 py-3.5">Experience</th>
                  <th className="px-6 py-3.5">Date Applied</th>
                  <th className="px-6 py-3.5">Match</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Stage Action</th>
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
                        Loading applications from database...
                      </span>
                    </td>
                  </tr>
                ) : filteredApplications.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      {applications.length === 0
                        ? "No candidate applications have been submitted yet."
                        : "No applications match your current search or filter."}
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map((app) => (
                    <tr
                      key={app._id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${getAvatarClass(app.candidateName)}`}
                          >
                            {getInitials(app.candidateName)}
                          </span>
                          <div>
                            <p className="font-semibold text-white">
                              {app.candidateName}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#71717a]">
                              <Mail className="size-3 shrink-0" />
                              <span>{app.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{app.role}</p>
                        {app.location && (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#71717a]">
                            <MapPin className="size-3 shrink-0" />
                            <span>{app.location}</span>
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4 text-[#8e929b]">
                        {app.experience || "—"}
                      </td>

                      <td className="px-6 py-4 text-[#8e929b]">
                        {app.createdAt
                          ? new Date(app.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      <td className="px-6 py-4 font-semibold text-[#a5b4fc]">
                        {typeof app.matchScore === "number"
                          ? `${app.matchScore}%`
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusBadgeStyles[app.status]}`}
                        >
                          {app.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <select
                          aria-label={`Change status for ${app.candidateName}`}
                          disabled={updatingId === app._id}
                          value={app.status}
                          onChange={(e) =>
                            handleStatusChange(
                              app._id,
                              e.target.value as ApplicationStatus
                            )
                          }
                          className="h-8 rounded-lg border border-white/[0.08] bg-[#18191f] px-2.5 text-[11px] font-medium text-white outline-none transition-colors focus:border-[#5c53fe] disabled:opacity-50"
                        >
                          <option value="New">New</option>
                          <option value="Reviewing">Reviewing</option>
                          <option value="Interviewing">Interviewing</option>
                          <option value="Hired">Hired</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}