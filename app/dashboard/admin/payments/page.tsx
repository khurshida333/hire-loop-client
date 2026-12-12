"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Building2,
  Calendar,
  ChevronDown,
  Download,
  Loader2,
  Search,
  UserCheck,
  Wallet,
  X,
} from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

type PaymentStatus = "Success" | "Pending" | "Failed"

interface PaymentRecord {
  _id: string
  userId?: string | null
  userEmail: string
  orgName?: string
  plan: string
  amount: number
  paymentMethod?: string
  transactionId: string
  status: PaymentStatus
  createdAt?: string
}

function getInitials(email: string) {
  const handle = email.split("@")[0] ?? ""
  return (
    handle
      .split(/[._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "TX"
  )
}

function formatUsd(amount: number) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value?: string) {
  if (!value) return "—"
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return "—"
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })
}

export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>(
    "All"
  )
  const [selectedTxn, setSelectedTxn] = useState<PaymentRecord | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadPayments() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE}/payments`, { cache: "no-store" })
        if (!res.ok) {
          throw new Error(`Failed to fetch payments (${res.status})`)
        }
        const data = (await res.json()) as PaymentRecord[]
        if (!active) return
        setTransactions(Array.isArray(data) ? data : [])
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load payments"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPayments()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedTxn) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedTxn(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedTxn])

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return transactions.filter((txn) => {
      const matchesStatus =
        statusFilter === "All" || txn.status === statusFilter
      const matchesQuery =
        !q ||
        txn.userEmail.toLowerCase().includes(q) ||
        txn.plan.toLowerCase().includes(q) ||
        txn.transactionId.toLowerCase().includes(q) ||
        (txn.orgName ?? "").toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [transactions, searchQuery, statusFilter])

  const metrics = useMemo(() => {
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    let totalRevenue = 0
    let monthlyRevenue = 0
    let activePro = 0
    let activeEnterprise = 0

    for (const txn of transactions) {
      if (txn.status === "Success") {
        totalRevenue += Number(txn.amount) || 0

        if (txn.createdAt) {
          const dt = new Date(txn.createdAt)
          if (
            !Number.isNaN(dt.getTime()) &&
            dt.getMonth() === currentMonth &&
            dt.getFullYear() === currentYear
          ) {
            monthlyRevenue += Number(txn.amount) || 0
          }
        }

        const planLower = txn.plan.toLowerCase()
        if (planLower.includes("pro")) activePro += 1
        if (planLower.includes("enterprise")) activeEnterprise += 1
      }
    }

    return { totalRevenue, monthlyRevenue, activePro, activeEnterprise }
  }, [transactions])

  function handleExportCsv() {
    const rows = [
      [
        "User Email",
        "Organization",
        "Plan",
        "Amount",
        "Date",
        "Transaction ID",
        "Status",
      ],
      ...filteredTransactions.map((t) => [
        t.userEmail,
        t.orgName ?? "Independent",
        t.plan,
        formatUsd(t.amount),
        formatDate(t.createdAt),
        t.transactionId,
        t.status,
      ]),
    ]
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "hireloop-payments.csv"
    link.click()
    URL.revokeObjectURL(url)
    setFeedback(`Exported ${filteredTransactions.length} transactions to CSV.`)
  }

  const kpiCards = [
    {
      label: "Total Revenue",
      value: loading ? "—" : formatUsd(metrics.totalRevenue),
      badge: `${transactions.length} records`,
      icon: Wallet,
    },
    {
      label: "This Month Revenue",
      value: loading ? "—" : formatUsd(metrics.monthlyRevenue),
      badge: "Current month",
      icon: Calendar,
    },
    {
      label: "Paid Pro Subscriptions",
      value: loading ? "—" : String(metrics.activePro),
      badge: "Pro tier",
      icon: UserCheck,
    },
    {
      label: "Paid Enterprise Plans",
      value: loading ? "—" : String(metrics.activeEnterprise),
      badge: "Enterprise tier",
      icon: Building2,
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
            placeholder="Search transactions, users, or IDs..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
          />
        </div>

        <span className="rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-xs font-medium text-[#d4d4d8]">
          Admin View
        </span>
      </header>

      <div className="mx-auto max-w-[1260px] space-y-6 px-6 py-8 lg:px-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Payments &amp; Subscriptions
          </h1>
          <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
            Real-time overview of platform revenue and recorded subscription
            transactions.
          </p>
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
          {kpiCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                    <Icon className="size-4" />
                  </div>
                  <span className="text-[11px] font-medium text-[#8e929b]">
                    {card.badge}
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
            <h2 className="text-sm font-semibold text-white sm:text-base">
              Recent Transactions
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  aria-label="Filter transactions by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "All" | PaymentStatus)
                  }
                  className="h-8 appearance-none rounded-lg border border-white/10 bg-[#18191f] pr-7 pl-3 text-xs font-medium text-white outline-none transition-colors focus:border-[#5c53fe]/70"
                >
                  <option value="All">Filter: All</option>
                  <option value="Success">Success</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-[#71717a]" />
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-[#e4e4e7]"
              >
                <Download className="size-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">User Email</th>
                  <th className="px-6 py-3.5">Plan</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Transaction ID</th>
                  <th className="px-6 py-3.5 text-right">Status</th>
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
                        Loading payment records...
                      </span>
                    </td>
                  </tr>
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-sm text-[#8e929b]"
                    >
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn) => {
                    const statusColor =
                      txn.status === "Success"
                        ? "text-emerald-400"
                        : txn.status === "Pending"
                          ? "text-amber-400"
                          : "text-rose-400"

                    const dotColor =
                      txn.status === "Success"
                        ? "bg-emerald-400"
                        : txn.status === "Pending"
                          ? "bg-amber-400"
                          : "bg-rose-400"

                    return (
                      <tr
                        key={txn._id}
                        onClick={() => setSelectedTxn(txn)}
                        className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1a1c23] text-[11px] font-semibold text-white">
                              {getInitials(txn.userEmail)}
                            </div>
                            <span className="font-medium text-white">
                              {txn.userEmail}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-3.5">
                          <span className="inline-flex rounded-md border border-white/[0.08] bg-[#18191f] px-2.5 py-0.5 text-[11px] font-medium text-[#d4d4d8]">
                            {txn.plan}
                          </span>
                        </td>

                        <td className="px-6 py-3.5 font-semibold text-white">
                          {formatUsd(txn.amount)}
                        </td>

                        <td className="px-6 py-3.5 text-[#8e929b]">
                          {formatDate(txn.createdAt)}
                        </td>

                        <td className="px-6 py-3.5 font-mono text-[11px] text-[#8e929b]">
                          {txn.transactionId}
                        </td>

                        <td className="px-6 py-3.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusColor}`}
                          >
                            <span
                              className={`size-1.5 rounded-full ${dotColor}`}
                            />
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

      {selectedTxn && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="relative w-full max-w-md space-y-4 rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedTxn(null)}
              aria-label="Close transaction receipt"
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <X className="size-4" />
            </button>

            <div className="pr-8">
              <p className="font-mono text-[11px] text-[#818cf8]">
                {selectedTxn.transactionId}
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">
                {formatUsd(selectedTxn.amount)} — {selectedTxn.plan}
              </h2>
              <p className="text-xs text-[#8e929b]">
                {selectedTxn.orgName ?? "Independent"}
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-white/[0.06] bg-[#18191f] p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8e929b]">Account</span>
                <span className="text-white">{selectedTxn.userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8e929b]">Method</span>
                <span className="text-white">
                  {selectedTxn.paymentMethod ?? "Card"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8e929b]">Date</span>
                <span className="text-white">
                  {formatDate(selectedTxn.createdAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8e929b]">Status</span>
                <span className="font-semibold text-white">
                  {selectedTxn.status}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setSelectedTxn(null)}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-white hover:bg-[#22242d]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}