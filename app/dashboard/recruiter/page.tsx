"use client"

import Link from "next/link"
import {
  CheckCircle2,
  FileText,
  Plus,
  Users,
  Zap,
} from "lucide-react"
import { useSession } from "@/lib/auth-client"

const stats = [
  { label: "Total Job Posts", value: "48", icon: FileText },
  { label: "Total Applicants", value: "1,284", icon: Users },
  { label: "Active Jobs", value: "18", icon: Zap },
  { label: "Jobs Closed", value: "32", icon: CheckCircle2 },
]

type ApplicationStatus = "Interviewing" | "New" | "Reviewing" | "Rejected"

const recentApplications: {
  id: string
  name: string
  initials: string
  avatarBg: string
  role: string
  dateApplied: string
  experience: string
  status: ApplicationStatus
}[] = [
  {
    id: "1",
    name: "Julianne Moore",
    initials: "JM",
    avatarBg: "bg-[#0e3a4c] text-[#38bdf8]",
    role: "Senior Product Designer",
    dateApplied: "Oct 24, 2023",
    experience: "6 years",
    status: "Interviewing",
  },
  {
    id: "2",
    name: "Robert Downey",
    initials: "RD",
    avatarBg: "bg-[#1e293b] text-[#94a3b8]",
    role: "Backend Engineer",
    dateApplied: "Oct 23, 2023",
    experience: "4 years",
    status: "New",
  },
  {
    id: "3",
    name: "Emma Stone",
    initials: "ES",
    avatarBg: "bg-[#27272a] text-[#e4e4e7]",
    role: "Marketing Lead",
    dateApplied: "Oct 22, 2023",
    experience: "8 years",
    status: "Reviewing",
  },
  {
    id: "4",
    name: "Chris Pratt",
    initials: "CP",
    avatarBg: "bg-[#1f2937] text-[#d1d5db]",
    role: "Product Manager",
    dateApplied: "Oct 21, 2023",
    experience: "5 years",
    status: "Rejected",
  },
]

const statusStyles: Record<ApplicationStatus, string> = {
  Interviewing: "border-[#6366f1]/35 bg-[#312e81]/45 text-[#a5b4fc]",
  New: "border-[#3b82f6]/35 bg-[#1e3a8a]/45 text-[#93c5fd]",
  Reviewing: "border-[#d97706]/35 bg-[#78350f]/40 text-[#fbbf24]",
  Rejected: "border-[#ef4444]/35 bg-[#7f1d1d]/40 text-[#fca5a5]",
}

export default function RecruiterDashboardPage() {
  const { data } = useSession()
  const recruiterName = data?.user?.name || "Alex Sterling"

  return (
    <div className="relative min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1200px] space-y-8">
        {/* Greeting */}
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Welcome back, {recruiterName}
        </h1>

        {/* Top 4 Metric Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/[0.06] bg-[#111216] p-6 transition-colors hover:border-white/[0.12]"
              >
                <div className="flex size-10 items-center justify-center rounded-xl border border-white/[0.06] bg-[#191b22] text-[#a1a1aa]">
                  <Icon className="size-4" />
                </div>
                <p className="mt-5 text-xs font-medium text-[#8e929b]">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-3xl font-bold tracking-tight text-white">
                  {stat.value}
                </p>
              </div>
            )
          })}
        </section>

        {/* Recent Applications */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Recent Applications
            </h2>
            <Link
              href="/dashboard/recruiter/applications"
              className="text-xs font-medium text-[#a1a1aa] transition-colors hover:text-white"
            >
              View all
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                    <th className="px-6 py-3.5">Candidate Name</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5">Date Applied</th>
                    <th className="px-6 py-3.5">Experience</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-sm">
                  {recentApplications.map((app) => (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${app.avatarBg}`}
                          >
                            {app.initials}
                          </span>
                          <span className="font-medium text-white">
                            {app.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#8e929b]">{app.role}</td>
                      <td className="px-6 py-4 text-[#8e929b]">
                        {app.dateApplied}
                      </td>
                      <td className="px-6 py-4 text-[#8e929b]">
                        {app.experience}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-medium ${statusStyles[app.status]}`}
                        >
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Add Job Button */}
      <Link
        href="/dashboard/recruiter/add-job"
        aria-label="Post a new job"
        className="fixed right-8 bottom-8 flex size-13 items-center justify-center rounded-full bg-white text-[#090a0d] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-transform hover:scale-105"
      >
        <Plus className="size-5 stroke-[2.25]" />
      </Link>
    </div>
  )
}