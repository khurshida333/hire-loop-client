"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Briefcase,
  Building2,
  Calendar,
  Download,
  Loader2,
  Search,
  Users,
  Wallet,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { fetchJobs, isJobActive, type JobRecord } from "@/lib/jobs-api"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

interface UserSummary {
  _id?: string
  role?: string
}

interface PaymentRecord {
  _id: string
  userEmail: string
  orgName?: string
  plan: string
  amount: number
  transactionId: string
  status: "Success" | "Pending" | "Failed"
  createdAt?: string
}

function getInitials(name: string) {
  return (
    name
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  )
}

function formatUsd(amount: number) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export default function AdminDashboardPage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<UserSummary[]>([])
  const [jobs, setJobs] = useState<JobRecord[]>([])
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [rangeDays, setRangeDays] = useState<30 | 7>(30)
  const [exportedBanner, setExportedBanner] = useState(false)
const [currentTime, setCurrentTime] = useState<number | null>(null)

  useEffect(() => {
    let active = true

    async function loadOverviewData() {
      setLoading(true)
      setError(null)
      try {
        const [usersRes, jobsData, paymentsRes] = await Promise.all([
          fetch(`${API_BASE}/user`, { cache: "no-store" }),
          fetchJobs(),
          fetch(`${API_BASE}/payments`, { cache: "no-store" }),
        ])

        if (!usersRes.ok) {
          throw new Error(`Failed to fetch users (${usersRes.status})`)
        }
        if (!paymentsRes.ok) {
          throw new Error(`Failed to fetch payments (${paymentsRes.status})`)
        }

        const usersData = (await usersRes.json()) as UserSummary[]
        const paymentsData = (await paymentsRes.json()) as PaymentRecord[]

        if (!active) return
        setUsers(Array.isArray(usersData) ? usersData : [])
        setJobs(jobsData)
        setPayments(Array.isArray(paymentsData) ? paymentsData : [])
        setCurrentTime(Date.now())
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load admin overview"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadOverviewData()

    return () => {
      active = false
    }
  }, [])

  const recruiterCount = useMemo(
    () =>
      users.filter((u) => String(u.role ?? "").toLowerCase() === "recruiter")
        .length,
    [users]
  )

  const activeJobsCount = useMemo(
    () => jobs.filter((job) => isJobActive(job)).length,
    [jobs]
  )

  const uniqueCompaniesCount = useMemo(() => {
    const names = new Set(
      jobs.map((job) => job.companyName.trim().toLowerCase()).filter(Boolean)
    )
    return names.size
  }, [jobs])

  const revenueInRange = useMemo(() => {
    if (currentTime === null) return 0
    const cutoff = currentTime - rangeDays * 24 * 60 * 60 * 1000
    return payments.reduce((sum, txn) => {
      if (txn.status !== "Success") return sum
      if (!txn.createdAt) return sum + (Number(txn.amount) || 0)
      const time = new Date(txn.createdAt).getTime()
      if (Number.isNaN(time) || time >= cutoff) {
        return sum + (Number(txn.amount) || 0)
      }
      return sum
    }, 0)
  }, [currentTime, payments, rangeDays])

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return payments
    return payments.filter(
      (item) =>
        item.userEmail.toLowerCase().includes(q) ||
        (item.orgName ?? "").toLowerCase().includes(q) ||
        item.plan.toLowerCase().includes(q) ||
        item.transactionId.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
    )
  }, [payments, searchQuery])

  function handleExportReport() {
    const rows = [
      [
        "User/Recruiter",
        "Organization",
        "Plan Type",
        "Transaction ID",
        "Amount",
        "Date",
        "Status",
      ],
      ...filteredTransactions.map((t) => [
        t.userEmail,
        t.orgName ?? "Independent",
        t.plan,
        t.transactionId,
        formatUsd(t.amount),
        t.createdAt ? new Date(t.createdAt).toLocaleString() : "—",
        t.status,
      ]),
    ]
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "hireloop-admin-overview.csv"
    link.click()
    URL.revokeObjectURL(url)
    setExportedBanner(true)
    setTimeout(() => setExportedBanner(false), 2500)
  }

  const kpiCards = [
    {
      label: "Total Users",
      value: loading ? "—" : String(users.length),
      delta: "Registered",
      icon: Users,
    },
    {
      label: "Total Recruiters",
      value: loading ? "—" : String(recruiterCount),
      delta: "Hiring accounts",
      icon: Briefcase,
    },
    {
      label: "Total Companies",
      value: loading ? "—" : String(uniqueCompaniesCount),
      delta: "Active orgs",
      icon: Building2,
    },
    {
      label: "Active Jobs Posted",
      value: loading ? "—" : String(activeJobsCount),
      delta: `${jobs.length} total`,
      icon: Briefcase,
    },
    {
      label: `Revenue (${rangeDays}d)`,
      value: loading ? "—" : formatUsd(revenueInRange),
      delta: "Successful",
      icon: Wallet,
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
            placeholder="Search transactions, plans, or IDs..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-[#8e929b]">
          <span>Admin Console</span>
          {session?.user?.name && (
            <span className="rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8]">
              {session.user.name}
            </span>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-[1260px] space-y-6 px-6 py-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Real-time platform performance, active listings, and subscription
              activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRangeDays((prev) => (prev === 30 ? 7 : 30))}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-[#111216] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#18191f]"
            >
              <Calendar className="size-3.5 text-[#a1a1aa]" />
              <span>Last {rangeDays} Days</span>
            </button>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-[#e4e4e7]"
            >
              <Download className="size-3.5" />
              <span>Export Report</span>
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

        {exportedBanner && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            Exported overview report CSV.
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {kpiCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5 transition-colors hover:border-white/[0.12]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                    <Icon className="size-4" />
                  </div>
                  <span className="text-[11px] font-medium text-emerald-400">
                    {card.delta}
                  </span>
                </div>
                <p className="mt-4 text-xs text-[#8e929b]">{card.label}</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                  {card.value}
                </p>
              </div>
            )
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
            <h2 className="text-sm font-semibold text-white sm:text-base">
              Recent Subscription Transactions
            </h2>
            <span className="text-xs text-[#8e929b]">
              {filteredTransactions.length} entries
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">User / Recruiter</th>
                  <th className="px-6 py-3.5">Plan Type</th>
                  <th className="px-6 py-3.5">Transaction ID</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading overview metrics...
                      </span>
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center text-sm text-[#8e929b]"
                    >
                      No subscription transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn) => {
                    const statusStyle =
                      txn.status === "Success"
                        ? "text-emerald-400"
                        : txn.status === "Pending"
                          ? "text-amber-400"
                          : "text-rose-400"

                    const dotStyle =
                      txn.status === "Success"
                        ? "bg-emerald-400"
                        : txn.status === "Pending"
                          ? "bg-amber-400"
                          : "bg-rose-400"

                    return (
                      <tr
                        key={txn._id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1a1c23] text-[11px] font-semibold text-[#d4d4d8]">
                              {getInitials(txn.userEmail)}
                            </div>
                            <div>
                              <p className="font-medium text-white">
                                {txn.userEmail}
                              </p>
                              <p className="text-[11px] text-[#71717a]">
                                {txn.orgName ?? "Independent"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex rounded-md border border-white/[0.08] bg-[#18191f] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8]">
                            {txn.plan}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-[11px] text-[#8e929b]">
                          {txn.transactionId}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-white">
                          {formatUsd(txn.amount)}
                        </td>
                        <td className="px-6 py-3.5 text-[#8e929b]">
                          {txn.createdAt
                            ? new Date(txn.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusStyle}`}
                          >
                            <span className={`size-1.5 rounded-full ${dotStyle}`} />
                            {txn.status}
                          </span>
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
    </div>
  )
}