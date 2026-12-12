"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  Activity,
  Bell,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Mail,
  Plus,
  Search,
  Send,
} from "lucide-react"

export type SeekerActivityItem = {
  id: string
  message: string
  timeLabel: string
  type: "application" | "alert" | "message"
}

export default function SeekerDashboardPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [savedCount] = useState(0)
  const [applicationsCount] = useState(0)
  const [interviewsCount] = useState(0)
  const [offersCount] = useState(0)
  const [activities] = useState<SeekerActivityItem[]>([])
  const [showAllActivity, setShowAllActivity] = useState(false)

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const base = q
      ? activities.filter((item) => item.message.toLowerCase().includes(q))
      : activities
    return showAllActivity ? base : base.slice(0, 6)
  }, [activities, searchQuery, showAllActivity])

  const cards = [
    {
      label: "Saved Jobs",
      value: savedCount,
      icon: Bookmark,
      iconColor: "text-[#8e929b]",
      href: "/dashboard/seeker/saved-jobs",
    },
    {
      label: "Applications Submitted",
      value: applicationsCount,
      icon: Send,
      iconColor: "text-[#8e929b]",
      href: "/dashboard/seeker/applications",
    },
    {
      label: "Interviews Scheduled",
      value: interviewsCount,
      icon: Calendar,
      iconColor: "text-[#eab308]",
      href: "/dashboard/seeker/applications",
    },
    {
      label: "Offers Received",
      value: offersCount,
      icon: CheckCircle2,
      iconColor: "text-[#22c55e]",
      href: "/dashboard/seeker/applications",
    },
  ]

  return (
    <div className="relative min-h-svh bg-[#090a0d] text-white">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for opportunities..."
            className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Messages"
            className="relative flex size-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Mail className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors hover:bg-white/[0.05] hover:text-white"
          >
            <Bell className="size-4" />
          </button>
          <Link
            href="/dashboard/seeker/settings"
            aria-label="Profile Settings"
            className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-[#18191f] text-xs font-semibold text-white transition-colors hover:border-white/25"
          >
            S
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1220px] space-y-8 px-6 py-8 lg:px-10">
        {/* Metric Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon
            return (
              <Link
                key={card.label}
                href={card.href}
                className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5 transition-colors hover:border-white/[0.14]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#8e929b]">
                    {card.label}
                  </span>
                  <Icon className={`size-4 ${card.iconColor}`} />
                </div>
                <p className="mt-5 text-2xl font-bold tracking-tight text-white">
                  {card.value}
                </p>
              </Link>
            )
          })}
        </section>

        {/* Recent Activity */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Recent Activity
            </h2>
            {activities.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAllActivity((prev) => !prev)}
                className="text-xs font-medium text-[#8e929b] transition-colors hover:text-white"
              >
                {showAllActivity ? "Show Less" : "View All Activity"}
              </button>
            )}
          </div>

          {filteredActivities.length === 0 ? (
            <div className="rounded-xl border border-white/[0.06] bg-[#111216] px-6 py-12 text-center">
              <Activity className="mx-auto size-5 text-[#71717a]" />
              <p className="mt-2.5 text-sm font-medium text-white">
                No recent activity yet
              </p>
              <p className="mt-1 text-xs text-[#71717a]">
                Your application updates, job alerts, and messages will appear
                here.
              </p>
              <Link
                href="/dashboard/seeker/jobs"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#18191f] px-4 text-xs font-medium text-white transition-colors hover:bg-[#20222a]"
              >
                <Briefcase className="size-3.5" />
                <span>Browse Jobs</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredActivities.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#111216] px-4 py-3.5 text-xs"
                >
                  <p className="text-[#e4e4e7]">{item.message}</p>
                  <span className="shrink-0 text-[11px] text-[#71717a]">
                    {item.timeLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Floating Quick Action Button */}
      <Link
        href="/dashboard/seeker/jobs"
        aria-label="Explore opportunities"
        className="fixed right-8 bottom-8 flex size-12 items-center justify-center rounded-full bg-white text-[#090a0d] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-transform hover:scale-105"
      >
        <Plus className="size-5 stroke-[2.25]" />
      </Link>
    </div>
  )
}