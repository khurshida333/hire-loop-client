"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ChevronDown,
  Download,
  Loader2,
  Search,
  Shield,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

type UserRole = "Seeker" | "Recruiter" | "Admin"
type AccountStatus = "Active" | "Suspended"

interface BackendUser {
  _id?: string
  id?: string
  name?: string
  email?: string
  role?: string
  status?: string
  createdAt?: string
}

interface AdminUserRecord {
  id: string
  name: string
  email: string
  role: UserRole
  joinDate: string
  status: AccountStatus
}

function normalizeUser(raw: BackendUser): AdminUserRecord {
  const id = String(raw._id ?? raw.id ?? "")
  const email = String(raw.email ?? "no-email@hireloop.app")
  const name = String(raw.name ?? email.split("@")[0] ?? "User")

  const rawRole = String(raw.role ?? "Seeker").toLowerCase()
  const role: UserRole =
    rawRole === "admin"
      ? "Admin"
      : rawRole === "recruiter"
        ? "Recruiter"
        : "Seeker"

  const status: AccountStatus =
    String(raw.status ?? "Active").toLowerCase() === "suspended"
      ? "Suspended"
      : "Active"

  const parsedDate = raw.createdAt ? new Date(raw.createdAt) : null
  const joinDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "—"

  return { id, name, email, role, joinDate, status }
}

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  )
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<"All" | UserRole>("All")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [pendingDeleteUser, setPendingDeleteUser] =
    useState<AdminUserRecord | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadUsers() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE}/user`, { cache: "no-store" })
        if (!res.ok) {
          throw new Error(`Failed to fetch users (${res.status})`)
        }
        const data = (await res.json()) as BackendUser[]
        if (!active) return
        setUsers(Array.isArray(data) ? data.map(normalizeUser) : [])
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load users")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadUsers()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!pendingDeleteUser) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !isDeleting) {
        setPendingDeleteUser(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [pendingDeleteUser, isDeleting])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((user) => {
      const matchesRole = roleFilter === "All" || user.role === roleFilter
      const matchesQuery =
        !q ||
        user.email.toLowerCase().includes(q) ||
        user.name.toLowerCase().includes(q) ||
        user.role.toLowerCase().includes(q)
      return matchesRole && matchesQuery
    })
  }, [users, searchQuery, roleFilter])

  const activeCount = useMemo(
    () => users.filter((u) => u.status === "Active").length,
    [users]
  )
  const recruiterCount = useMemo(
    () => users.filter((u) => u.role === "Recruiter").length,
    [users]
  )
  const suspendedCount = useMemo(
    () => users.filter((u) => u.status === "Suspended").length,
    [users]
  )

  async function handleToggleRole(user: AdminUserRecord) {
    const nextRole: UserRole = user.role === "Seeker" ? "Recruiter" : "Seeker"
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/user/${user.id}/admin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      })
      if (!res.ok) {
        throw new Error(`Failed to update role (${res.status})`)
      }
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, role: nextRole } : item
        )
      )
      setFeedback(`Updated ${user.name}'s role to ${nextRole}.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role")
    }
  }

  async function handleToggleStatus(user: AdminUserRecord) {
    const nextStatus: AccountStatus =
      user.status === "Active" ? "Suspended" : "Active"
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/user/${user.id}/admin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (!res.ok) {
        throw new Error(`Failed to update status (${res.status})`)
      }
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, status: nextStatus } : item
        )
      )
      setFeedback(
        nextStatus === "Suspended"
          ? `Suspended ${user.name}'s account.`
          : `Reactivated ${user.name}'s account.`
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status")
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDeleteUser || isDeleting) return
    const target = pendingDeleteUser
    setIsDeleting(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/user/${target.id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        throw new Error(`Failed to delete user (${res.status})`)
      }
      setUsers((prev) => prev.filter((item) => item.id !== target.id))
      setFeedback(`Removed user account for ${target.email}.`)
      setPendingDeleteUser(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user")
    } finally {
      setIsDeleting(false)
    }
  }

  function handleExportList() {
    const rows = [
      ["Name", "Email", "Role", "Join Date", "Status"],
      ...filteredUsers.map((u) => [u.name, u.email, u.role, u.joinDate, u.status]),
    ]
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "hireloop-users.csv"
    link.click()
    URL.revokeObjectURL(url)
    setFeedback(`Exported ${filteredUsers.length} user records to CSV.`)
  }

  const kpiCards = [
    {
      label: "Total Users",
      value: loading ? "—" : String(users.length),
      subtext: `${activeCount} active accounts`,
      subTone: "text-emerald-400",
    },
    {
      label: "Recruiter Accounts",
      value: loading ? "—" : String(recruiterCount),
      subtext: `${Math.max(0, users.length - recruiterCount)} non-recruiter`,
      subTone: "text-emerald-400",
    },
    {
      label: "Suspended Accounts",
      value: loading ? "—" : String(suspendedCount),
      subtext:
        users.length > 0
          ? `${((suspendedCount / users.length) * 100).toFixed(1)}% of total`
          : "0% of total",
      subTone: "text-[#8e929b]",
    },
    {
      label: "Filtered Results",
      value: loading ? "—" : String(filteredUsers.length),
      subtext: roleFilter === "All" ? "All roles shown" : `Role: ${roleFilter}`,
      subTone: "text-[#818cf8]",
    },
  ]

  return (
    <div className="min-h-svh bg-[#090a0d] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by email or name..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
          />
        </div>

        <button
          type="button"
          onClick={() =>
            setRoleFilter((prev) =>
              prev === "All"
                ? "Recruiter"
                : prev === "Recruiter"
                  ? "Seeker"
                  : "All"
            )
          }
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.06] bg-[#111216] px-3 text-xs font-medium text-[#d4d4d8] transition-colors hover:border-white/15 hover:text-white"
        >
          <Shield className="size-3.5 text-[#818cf8]" />
          <span>Role View: {roleFilter}</span>
        </button>
      </header>

      <div className="mx-auto max-w-[1260px] space-y-6 px-6 py-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              User Management
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Review, filter, and manage platform access for all users.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as "All" | UserRole)
                }
                className="h-9 appearance-none rounded-lg border border-white/10 bg-[#111216] pr-8 pl-3.5 text-xs font-medium text-white outline-none transition-colors focus:border-[#5c53fe]/70"
              >
                <option value="All">All Roles</option>
                <option value="Seeker">Seeker</option>
                <option value="Recruiter">Recruiter</option>
                <option value="Admin">Admin</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
            </div>

            <button
              type="button"
              onClick={handleExportList}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-[#e4e4e7]"
            >
              <Download className="size-3.5" />
              <span>Export List</span>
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

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5"
            >
              <p className="text-xs text-[#8e929b]">{card.label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-white">
                {card.value}
              </p>
              <p className={`mt-1.5 text-[11px] font-medium ${card.subTone}`}>
                {card.subtext}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">User Name</th>
                  <th className="px-6 py-3.5">Email Address</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Join Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading users from database...
                      </span>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      No users found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const isActive = user.status === "Active"
                    const roleBadgeClass =
                      user.role === "Recruiter"
                        ? "border-[#5c53fe]/40 bg-[#5c53fe]/15 text-[#a5b4fc]"
                        : user.role === "Admin"
                          ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                          : "border-white/[0.08] bg-[#18191f] text-[#d4d4d8]"

                    return (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1a1c23] text-[11px] font-semibold text-white">
                              {getInitials(user.name)}
                            </div>
                            <span className="font-semibold text-white">
                              {user.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-[#8e929b]">
                          {user.email}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${roleBadgeClass}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-[#8e929b]">
                          {user.joinDate}
                        </td>

                        <td className="px-6 py-4">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                              <span className="size-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium text-rose-400">
                              <span className="size-1.5 rounded-full bg-rose-400" />
                              Suspended
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleRole(user)}
                              className="text-xs font-medium text-[#a1a1aa] transition-colors hover:text-white"
                            >
                              {user.role === "Seeker"
                                ? "Make Recruiter"
                                : "Make Seeker"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(user)}
                              className={
                                isActive
                                  ? "inline-flex items-center gap-1 text-xs font-semibold text-rose-400 transition-colors hover:text-rose-300"
                                  : "inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 transition-colors hover:text-emerald-300"
                              }
                            >
                              {isActive ? (
                                <>
                                  <UserX className="size-3.5" />
                                  <span>Suspend</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="size-3.5" />
                                  <span>Activate</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => setPendingDeleteUser(user)}
                              aria-label={`Delete ${user.name}`}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#71717a] transition-colors hover:text-rose-400"
                            >
                              <Trash2 className="size-3.5" />
                              <span>Delete</span>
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
      </div>

      {pendingDeleteUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setPendingDeleteUser(null)}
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
                <h2
                  id="delete-user-title"
                  className="text-base font-semibold text-white"
                >
                  Delete User Account?
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#8e929b]">
                  Remove{" "}
                  <span className="font-semibold text-white">
                    {pendingDeleteUser.name}
                  </span>{" "}
                  ({pendingDeleteUser.email}) from MongoDB?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteUser(null)}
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
                <span>{isDeleting ? "Deleting..." : "Delete User"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}