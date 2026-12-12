"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Bell, Download, FileText, Loader2, Mail, Search } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import {
  fetchSeekerApplications,
  type SeekerApplicationRecord,
  type SeekerApplicationStatus,
} from "@/lib/seeker-api"

const statusStyles: Record<SeekerApplicationStatus, string> = {
  New: "border-white/10 bg-[#18191f] text-[#d4d4d8]",
  Reviewing: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  Interviewing: "border-blue-500/30 bg-blue-500/15 text-blue-300",
  Hired: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  Rejected: "border-red-500/30 bg-red-500/15 text-red-400",
}

export default function SeekerApplicationsPage() {
  const { data: session } = useSession()
  const [applications, setApplications] = useState<SeekerApplicationRecord[]>(
    []
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"active" | "archived">("active")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  async function loadApps() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSeekerApplications({
        applicantId: session?.user?.id,
      })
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
        const data = await fetchSeekerApplications({
          applicantId: session?.user?.id,
        })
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
  }, [session?.user?.id])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return applications.filter((row) => {
      const isClosed = row.status === "Hired" || row.status === "Rejected"
      const matchesMode = viewMode === "archived" ? isClosed : !isClosed
      const matchesSearch =
        !q ||
        row.role.toLowerCase().includes(q) ||
        (row.location ?? "").toLowerCase().includes(q)
      return matchesMode && matchesSearch
    })
  }, [applications, searchQuery, viewMode])

  const totalApplied = applications.length
  const shortlistedCount = applications.filter(
    (a) => a.status === "Reviewing"
  ).length
  const interviewsCount = applications.filter(
    (a) => a.status === "Interviewing"
  ).length
  const offersCount = applications.filter((a) => a.status === "Hired").length
  const successRate =
    totalApplied > 0 ? Math.round((offersCount / totalApplied) * 100) : 0

  function handleExportCsv() {
    const headers = ["Role", "Location", "Applied", "Status"]
    const lines = [
      headers.join(","),
      ...filteredRows.map((r) =>
        [
          r.role,
          r.location ?? "",
          r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "",
          r.status,
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ]
    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "my-applications.csv"
    link.click()
    URL.revokeObjectURL(url)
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
            placeholder="Search applications..."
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
          <button
            type="button"
            aria-label="Messages"
            className="flex size-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Mail className="size-4" />
          </button>
          <Link
            href="/dashboard/seeker/settings"
            aria-label="Profile Settings"
            className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-[#18191f] text-xs font-semibold text-white"
          >
            S
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1220px] space-y-6 px-6 py-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              My Applications
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Track your job applications and interview progress in real-time.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#111216] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("active")}
                className={
                  viewMode === "active"
                    ? "rounded-md bg-[#1f2129] px-3 py-1 font-medium text-white"
                    : "rounded-md px-3 py-1 text-[#71717a] hover:text-white"
                }
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setViewMode("archived")}
                className={
                  viewMode === "archived"
                    ? "rounded-md bg-[#1f2129] px-3 py-1 font-medium text-white"
                    : "rounded-md px-3 py-1 text-[#71717a] hover:text-white"
                }
              >
                Archived
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90"
            >
              <Download className="size-3.5" />
              <span>Export CSV</span>
            </button>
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
              onClick={loadApps}
              className="underline hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <div className="rounded-xl border border-white/[0.06] bg-[#111216] p-5">
            <p className="text-xs font-medium text-[#8e929b]">Total Applied</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {loading ? "—" : totalApplied}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#111216] p-5">
            <p className="text-xs font-medium text-[#8e929b]">Reviewing</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {loading ? "—" : shortlistedCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#111216] p-5">
            <p className="text-xs font-medium text-[#8e929b]">Interviews</p>
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {loading ? "—" : interviewsCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#111216] p-5">
            <p className="text-xs font-medium text-[#8e929b]">Success Rate</p>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {loading ? "—" : `${successRate}%`}
            </p>
          </div>
        </section>

        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-medium text-[#71717a]">
                  <th className="px-6 py-3.5">Job Title</th>
                  <th className="px-6 py-3.5">Location</th>
                  <th className="px-6 py-3.5">Applied</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading applications...
                      </span>
                    </td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-14 text-center text-sm text-[#8e929b]"
                    >
                      <FileText className="mx-auto mb-2.5 size-5 text-[#71717a]" />
                      <p className="font-medium text-white">
                        No applications found
                      </p>
                      <p className="mt-1 text-xs text-[#71717a]">
                        When you apply to roles, they will appear here.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr
                      key={row._id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                            <FileText className="size-3.5" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">
                              {row.role}
                            </p>
                            {row.department && (
                              <p className="text-[11px] text-[#71717a]">
                                {row.department}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#d4d4d8]">
                        {row.location || "—"}
                      </td>
                      <td className="px-6 py-4 text-[#8e929b]">
                        {row.createdAt
                          ? new Date(row.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusStyles[row.status]}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedId(
                              selectedId === row._id ? null : row._id
                            )
                          }
                          className="text-xs font-medium text-[#a1a1aa] transition-colors hover:text-white"
                        >
                          {selectedId === row._id ? "Hide" : "Details"}
                        </button>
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