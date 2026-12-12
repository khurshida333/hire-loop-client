"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  Bell,
  Check,
  CreditCard,
  Download,
  Mail,
  Plus,
  Search,
} from "lucide-react"

export type BillingInvoiceItem = {
  id: string
  dateLabel: string
  planName: string
  amountLabel: string
  transactionId: string
  status: "Paid" | "Pending" | "Failed"
}

export default function SeekerBillingPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [planName, setPlanName] = useState("Free Tier")
  const [priceLabel, setPriceLabel] = useState("$0 / mo")
  const [nextBillingDate] = useState("—")
  const [cardLast4, setCardLast4] = useState<string | null>(null)
  const [cardHolder, setCardHolder] = useState("")
  const [cardExpiry, setCardExpiry] = useState("")
  const [invoices] = useState<BillingInvoiceItem[]>([])
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return invoices
    return invoices.filter(
      (inv) =>
        inv.planName.toLowerCase().includes(q) ||
        inv.transactionId.toLowerCase().includes(q) ||
        inv.dateLabel.toLowerCase().includes(q)
    )
  }, [invoices, searchQuery])

  function handleUpgradePlan() {
    setPlanName("Professional Tier")
    setPriceLabel("$29 / mo")
    setStatusMessage("Selected Professional Tier ($29/mo).")
  }

  function handleManagePlan() {
    setPlanName("Free Tier")
    setPriceLabel("$0 / mo")
    setStatusMessage("Switched to Free Tier.")
  }

  function handleAddPaymentMethod() {
    setCardLast4("4242")
    setCardHolder("Account Holder")
    setCardExpiry("12/28")
    setStatusMessage("Card ending in 4242 added.")
  }

  return (
    <div className="min-h-svh bg-[#090a0d] text-white">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoices or plans..."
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Subscription &amp; Billing
          </h1>
          <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
            Manage your professional tier features, recurring payments, and
            billing history.
          </p>
        </div>

        {statusMessage && (
          <div className="rounded-xl border border-[#5c53fe]/30 bg-[#5c53fe]/10 px-4 py-2.5 text-xs text-[#c7d2fe]">
            {statusMessage}
          </div>
        )}

        {/* Plan + Payment Method */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#111216] p-6 lg:col-span-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block rounded bg-white px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#090a0d] uppercase">
                    Current Plan
                  </span>
                  <h2 className="mt-3 text-xl font-bold text-white">
                    {planName}
                  </h2>
                  <p className="mt-1 text-xs text-[#8e929b]">
                    Unlock global job insights and unlimited applications.
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{priceLabel}</p>
                  <p className="mt-1 text-[11px] text-[#71717a]">
                    Next billing date: {nextBillingDate}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 text-xs text-[#d4d4d8] sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  <span>Unlimited Applications</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  <span>Premium Job Insights</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  <span>Priority Candidate Badge</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-400" />
                  <span>Direct Recruiter Messaging</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleUpgradePlan}
                className="h-9 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90"
              >
                Upgrade Plan
              </button>
              <button
                type="button"
                onClick={handleManagePlan}
                className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#20222a]"
              >
                Manage Plan
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#111216] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Payment Method
              </h2>
              <span className="rounded border border-white/[0.08] bg-[#18191f] px-2 py-0.5 text-[10px] font-medium tracking-wider text-[#71717a] uppercase">
                Card Billing
              </span>
            </div>

            {cardLast4 ? (
              <div className="my-5 rounded-xl border border-white/10 bg-gradient-to-br from-[#2e1065] via-[#1e1b4b] to-[#0f172a] p-5">
                <div className="flex items-center justify-between">
                  <CreditCard className="size-5 text-amber-300" />
                  <span className="text-xs font-semibold tracking-wider text-white/80">
                    CARD
                  </span>
                </div>
                <p className="mt-6 font-mono text-base tracking-widest text-white">
                  •••• •••• •••• {cardLast4}
                </p>
                <div className="mt-5 flex items-end justify-between text-[10px] uppercase">
                  <div>
                    <p className="text-white/50">Card Holder</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {cardHolder}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/50">Expires</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {cardExpiry}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="my-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#18191f]/60 px-4 py-8 text-center">
                <CreditCard className="size-5 text-[#71717a]" />
                <p className="mt-2 text-xs font-medium text-[#d4d4d8]">
                  No payment method on file
                </p>
                <p className="mt-0.5 text-[11px] text-[#71717a]">
                  Add a card to enable paid tier upgrades.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleAddPaymentMethod}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#a1a1aa] transition-colors hover:text-white"
            >
              <Plus className="size-3.5" />
              <span>Add New Payment Method</span>
            </button>
          </div>
        </section>

        {/* Billing History */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Billing History
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#8e929b]">
              <Download className="size-3.5" />
              <span>Export PDF</span>
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] text-[11px] font-medium text-[#71717a]">
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Plan</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Transaction ID</th>
                    <th className="px-6 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-xs">
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-10 text-center text-xs text-[#71717a]"
                      >
                        No billing transactions yet.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="px-6 py-3.5 text-[#d4d4d8]">
                          {inv.dateLabel}
                        </td>
                        <td className="px-6 py-3.5 text-[#a1a1aa]">
                          {inv.planName}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-white">
                          {inv.amountLabel}
                        </td>
                        <td className="px-6 py-3.5 font-mono text-[11px] text-[#71717a]">
                          {inv.transactionId}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <span className="inline-flex rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Support Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-[#111216] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-white">
              Need help with your invoice?
            </p>
            <p className="mt-0.5 text-xs text-[#8e929b]">
              Our support team is available to help resolve any payment issues or
              clarify billing details.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setStatusMessage("Support request noted.")}
              className="h-9 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#20222a]"
            >
              Contact Support
            </button>
            <Link
              href="/dashboard/seeker/billing"
              className="text-xs text-[#8e929b] hover:text-white"
            >
              Read Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}