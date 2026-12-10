"use client"

import Link from "next/link"
import { useState } from "react"
import {
  ChevronRight,
  Code2,
  Globe,
  MapPin,
  Megaphone,
  MoreVertical,
  PenTool,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react"

type JobPost = {
  id: string
  title: string
  dept: string
  deptColor: string
  iconBg: string
  icon: LucideIcon
  company: string
  location: string
  isRemote: boolean
  type: "Full-time" | "Part-time"
  compensation: string
  applicants: number
  status: "Active" | "Expired"
  deadline: string
  postedLabel: string
}

const initialJobs: JobPost[] = [
  {
    id: "1",
    title: "Frontend Developer",
    dept: "Engineering",
    deptColor: "text-[#60a5fa]",
    iconBg: "bg-[#1e293b] text-[#60a5fa]",
    icon: Code2,
    company: "HirePulse Network",
    location: "Remote (New York, USA)",
    isRemote: true,
    type: "Full-time",
    compensation: "€25 – €40 / hr",
    applicants: 34,
    status: "Active",
    deadline: "May 30, 2025",
    postedLabel: "Posted 4d ago",
  },
  {
    id: "2",
    title: "Senior Product Designer",
    dept: "Design",
    deptColor: "text-[#fb923c]",
    iconBg: "bg-[#2c1d14] text-[#fb923c]",
    icon: PenTool,
    company: "HirePulse Labs",
    location: "London, UK (Hybrid)",
    isRemote: false,
    type: "Full-time",
    compensation: "€90k – €115k / yr",
    applicants: 19,
    status: "Active",
    deadline: "Jun 14, 2025",
    postedLabel: "Posted 1w ago",
  },
  {
    id: "3",
    title: "DevOps Specialist",
    dept: "Infrastructure",
    deptColor: "text-[#38bdf8]",
    iconBg: "bg-[#132938] text-[#38bdf8]",
    icon: RefreshCw,
    company: "HirePulse Platform",
    location: "Berlin, Germany",
    isRemote: false,
    type: "Full-time",
    compensation: "€95k – €120k / yr",
    applicants: 12,
    status: "Active",
    deadline: "Jun 30, 2025",
    postedLabel: "Posted 2w ago",
  },
  {
    id: "4",
    title: "Product Marketing Lead",
    dept: "Marketing",
    deptColor: "text-[#a78bfa]",
    iconBg: "bg-[#231d38] text-[#a78bfa]",
    icon: Megaphone,
    company: "HirePulse Network",
    location: "Remote (EU/US)",
    isRemote: true,
    type: "Full-time",
    compensation: "€80k – €105k / yr",
    applicants: 27,
    status: "Active",
    deadline: "Jul 15, 2025",
    postedLabel: "Posted 5d ago",
  },
  {
    id: "5",
    title: "QA Automation Engineer",
    dept: "Quality",
    deptColor: "text-[#818cf8]",
    iconBg: "bg-[#1b1f36] text-[#818cf8]",
    icon: ShieldCheck,
    company: "HirePulse Platform",
    location: "Dublin, Ireland (Hybrid)",
    isRemote: false,
    type: "Part-time",
    compensation: "€35 – €50 / hr",
    applicants: 8,
    status: "Expired",
    deadline: "May 01, 2025",
    postedLabel: "Closed",
  },
]

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState<JobPost[]>(initialJobs)

  function handleDelete(id: string) {
    setJobs((prev) => prev.filter((job) => job.id !== id))
  }

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1260px] space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-[#71717a]">
              <span>Manage Jobs</span>
              <ChevronRight className="size-3.5" />
              <span className="font-medium text-[#818cf8]">
                Job Listings &amp; Postings
              </span>
            </nav>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Manage Job Posts
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Review live listings, monitor applicants, and update job details
              across your organization.
            </p>
          </div>

          <Link
            href="/dashboard/recruiter/add-job"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#5c53fe] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_-6px_rgba(92,83,254,0.85)] transition-colors hover:bg-[#4f46e5]"
          >
            <Plus className="size-4" />
            <span>New Job Post</span>
          </Link>
        </div>

        {/* Listings Table */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-5 py-3.5">Job Title &amp; Dept</th>
                  <th className="px-5 py-3.5">Company &amp; Location</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Compensation</th>
                  <th className="px-5 py-3.5">Applicants</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {jobs.map((job) => {
                  const Icon = job.icon
                  const LocationIcon = job.isRemote ? Globe : MapPin
                  return (
                    <tr
                      key={job.id}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${job.iconBg}`}
                          >
                            <Icon className="size-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">
                              {job.title}
                            </p>
                            <p className={`mt-0.5 text-[11px] ${job.deptColor}`}>
                              {job.dept}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-[#e4e4e7]">
                          {job.company}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#71717a]">
                          <LocationIcon className="size-3 shrink-0" />
                          <span>{job.location}</span>
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full border border-white/[0.08] bg-[#1a1c23] px-2.5 py-0.5 text-[11px] font-medium text-[#d4d4d8]">
                          {job.type}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-white">
                        {job.compensation}
                      </td>

                      <td className="px-5 py-4">
                        <div className="inline-flex items-center gap-1.5 font-medium text-[#a5b4fc]">
                          <Users className="size-3.5 text-[#818cf8]" />
                          <span>{job.applicants} Candidates</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {job.status === "Active" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#71717a]">
                            <span className="size-1.5 rounded-full bg-[#71717a]" />
                            Expired
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-[#d4d4d8]">
                          {job.deadline}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#71717a]">
                          {job.postedLabel}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#5c53fe]/30 bg-[#5c53fe]/15 px-3 text-[11px] font-semibold text-[#a5b4fc] transition-colors hover:bg-[#5c53fe]/25"
                          >
                            <Pencil className="size-3" />
                            <span>Update</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(job.id)}
                            aria-label={`Delete ${job.title}`}
                            className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#8e929b] transition-colors hover:border-red-500/30 hover:text-red-400"
                          >
                            <Trash2 className="size-3.5" />
                          </button>

                          <button
                            type="button"
                            aria-label="More actions"
                            className="flex size-7 items-center justify-center rounded-lg text-[#71717a] transition-colors hover:bg-white/[0.05] hover:text-white"
                          >
                            <MoreVertical className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}