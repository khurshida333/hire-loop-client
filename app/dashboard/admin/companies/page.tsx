"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Search,
  Users,
  X,
} from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

interface CompanyRecord {
  _id?: string
  userId?: string | null
  recruiterName?: string
  recruiterEmail: string
  logo?: string | null
  role?: string
  companyName: string
  companyWebsite?: string
  industry?: string
  companySize?: string
  headquarters?: string
  companyBio?: string
  createdAt?: string
  updatedAt?: string
}

function getCompanyInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CO"
  )
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function normalizeUrl(url?: string) {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<CompanyRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedIndustry, setSelectedIndustry] = useState("all")
  const [selectedCompany, setSelectedCompany] = useState<CompanyRecord | null>(
    null
  )

  useEffect(() => {
    let active = true

    async function loadCompanies() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE}/companies`, { cache: "no-store" })
        if (!res.ok) {
          throw new Error(`Failed to fetch companies (${res.status})`)
        }
        const data: unknown = await res.json()
        if (!active) return
        setCompanies(Array.isArray(data) ? (data as CompanyRecord[]) : [])
      } catch (err) {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load companies"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadCompanies()

    return () => {
      active = false
    }
  }, [])

  const industries = useMemo(() => {
    const set = new Set<string>()
    for (const company of companies) {
      const ind = (company.industry ?? "").trim()
      if (ind) set.add(ind)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [companies])

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return companies.filter((company) => {
      const matchesIndustry =
        selectedIndustry === "all" ||
        (company.industry ?? "").trim().toLowerCase() ===
          selectedIndustry.toLowerCase()

      if (!matchesIndustry) return false
      if (!q) return true

      return (
        (company.companyName ?? "").toLowerCase().includes(q) ||
        (company.recruiterName ?? "").toLowerCase().includes(q) ||
        (company.recruiterEmail ?? "").toLowerCase().includes(q) ||
        (company.industry ?? "").toLowerCase().includes(q) ||
        (company.headquarters ?? "").toLowerCase().includes(q)
      )
    })
  }, [companies, searchQuery, selectedIndustry])

  return (
    <div className="min-h-svh bg-[#090a0d] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] bg-[#090a0d] px-6 py-3.5 lg:px-10">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <Link
            href="/dashboard/admin"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111216] px-3 text-xs font-medium text-[#a1a1aa] transition-colors hover:bg-[#18191f] hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            <span>Overview</span>
          </Link>

          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 text-[#71717a]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, recruiter, email, or location..."
              className="h-9 w-full rounded-lg border border-white/[0.06] bg-[#111216] pr-3.5 pl-9 text-xs text-white transition-colors outline-none placeholder:text-[#71717a] focus:border-[#5c53fe]/70"
            />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#111216] px-2.5 py-1 text-[11px] font-medium text-[#a1a1aa]">
          <Lock className="size-3 text-[#818cf8]" />
          <span>Read-Only View</span>
        </div>
      </header>

      <div className="mx-auto max-w-[1260px] space-y-6 px-6 py-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Registered Companies
            </h1>
            <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
              Company profiles submitted by recruiters during sign-up. Records
              are view-only here.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Filter by industry"
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="h-9 rounded-lg border border-white/10 bg-[#111216] px-3 text-xs font-medium text-white transition-colors outline-none hover:bg-[#18191f] focus:border-[#5c53fe]/70"
            >
              <option value="all" className="bg-[#111216]">
                All Industries ({companies.length})
              </option>
              {industries.map((ind) => (
                <option key={ind} value={ind} className="bg-[#111216]">
                  {ind}
                </option>
              ))}
            </select>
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

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center justify-between">
              <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                <Building2 className="size-4" />
              </div>
              <span className="text-[11px] font-medium text-emerald-400">
                Sign-up data
              </span>
            </div>
            <p className="mt-4 text-xs text-[#8e929b]">Total Companies</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white">
              {loading ? "—" : String(companies.length)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center justify-between">
              <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                <Globe className="size-4" />
              </div>
              <span className="text-[11px] font-medium text-[#8e929b]">
                Categories
              </span>
            </div>
            <p className="mt-4 text-xs text-[#8e929b]">Industries Represented</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white">
              {loading ? "—" : String(industries.length)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-5">
            <div className="flex items-center justify-between">
              <div className="flex size-8 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18191f] text-[#a1a1aa]">
                <Users className="size-4" />
              </div>
              <span className="text-[11px] font-medium text-[#8e929b]">
                Filtered
              </span>
            </div>
            <p className="mt-4 text-xs text-[#8e929b]">Showing Results</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white">
              {loading ? "—" : String(filteredCompanies.length)}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111216]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
            <h2 className="text-sm font-semibold text-white sm:text-base">
              Company Directory
            </h2>
            <span className="text-xs text-[#8e929b]">
              {filteredCompanies.length} companies
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.06] bg-[#16181f] text-[10px] font-semibold tracking-wider text-[#71717a] uppercase">
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-6 py-3.5">Industry</th>
                  <th className="px-6 py-3.5">Size</th>
                  <th className="px-6 py-3.5">Location</th>
                  <th className="px-6 py-3.5">Recruiter</th>
                  <th className="px-6 py-3.5">Registered</th>
                  <th className="px-6 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-sm text-[#8e929b]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="size-4 animate-spin text-[#818cf8]" />
                        Loading registered companies...
                      </span>
                    </td>
                  </tr>
                ) : filteredCompanies.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-sm text-[#8e929b]"
                    >
                      No companies match your current filter.
                    </td>
                  </tr>
                ) : (
                  filteredCompanies.map((company, idx) => {
                    const websiteHref = normalizeUrl(company.companyWebsite)
                    return (
                      <tr
                        key={company._id ?? `${company.recruiterEmail}-${idx}`}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            {company.logo ? (
                              <img
                                src={company.logo}
                                alt={company.companyName}
                                className="size-9 shrink-0 rounded-lg border border-white/10 bg-[#1a1c23] object-cover"
                              />
                            ) : (
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1a1c23] text-[11px] font-semibold text-[#d4d4d8]">
                                {getCompanyInitials(company.companyName)}
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-white">
                                {company.companyName}
                              </p>
                              {websiteHref ? (
                                <a
                                  href={websiteHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-[#818cf8] hover:underline"
                                >
                                  <span>{company.companyWebsite}</span>
                                  <ExternalLink className="size-3" />
                                </a>
                              ) : (
                                <p className="text-[11px] text-[#71717a]">
                                  No website provided
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex rounded-md border border-white/[0.08] bg-[#18191f] px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8]">
                            {company.industry || "—"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-[#d4d4d8]">
                          {company.companySize || "—"}
                        </td>
                        <td className="px-6 py-3.5 text-[#8e929b]">
                          {company.headquarters || "—"}
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-white">
                            {company.recruiterName || "—"}
                          </p>
                          <p className="text-[11px] text-[#71717a]">
                            {company.recruiterEmail}
                          </p>
                        </td>
                        <td className="px-6 py-3.5 text-[#8e929b]">
                          {formatDate(company.createdAt)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedCompany(company)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#18191f] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:border-white/20 hover:bg-[#20222b]"
                          >
                            <Eye className="size-3.5 text-[#a1a1aa]" />
                            <span>View</span>
                          </button>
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

      {/* Read-Only Company Inspector Modal */}
      {selectedCompany && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="company-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCompany(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111216] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div className="flex items-center gap-3">
                {selectedCompany.logo ? (
                  <img
                    src={selectedCompany.logo}
                    alt={selectedCompany.companyName}
                    className="size-11 shrink-0 rounded-xl border border-white/10 bg-[#1a1c23] object-cover"
                  />
                ) : (
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#1a1c23] text-xs font-semibold text-[#d4d4d8]">
                    {getCompanyInitials(selectedCompany.companyName)}
                  </div>
                )}
                <div>
                  <h3
                    id="company-modal-title"
                    className="text-base font-bold text-white"
                  >
                    {selectedCompany.companyName}
                  </h3>
                  <p className="text-xs text-[#8e929b]">
                    {selectedCompany.industry || "Unspecified industry"} •{" "}
                    {selectedCompany.companySize || "Unspecified size"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                aria-label="Close details"
                className="rounded-lg border border-white/[0.08] bg-[#18191f] p-1.5 text-[#a1a1aa] transition-colors hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-[#d4d4d8]">
                <MapPin className="size-4 shrink-0 text-[#71717a]" />
                <span>
                  Headquarters:{" "}
                  <strong className="font-medium text-white">
                    {selectedCompany.headquarters || "—"}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-[#d4d4d8]">
                <Mail className="size-4 shrink-0 text-[#71717a]" />
                <span>
                  Recruiter:{" "}
                  <strong className="font-medium text-white">
                    {selectedCompany.recruiterName || "—"}
                  </strong>{" "}
                  ({selectedCompany.recruiterEmail})
                </span>
              </div>

              {normalizeUrl(selectedCompany.companyWebsite) && (
                <div className="flex items-center gap-2.5 text-[#d4d4d8]">
                  <Globe className="size-4 shrink-0 text-[#71717a]" />
                  <a
                    href={normalizeUrl(selectedCompany.companyWebsite)!}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#818cf8] hover:underline"
                  >
                    <span>{selectedCompany.companyWebsite}</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              )}

              <div className="pt-2">
                <p className="text-[11px] font-semibold tracking-wider text-[#71717a] uppercase">
                  Company Bio (Read-Only)
                </p>
                <p className="mt-1.5 rounded-xl border border-white/[0.06] bg-[#0b0c10] p-3.5 leading-relaxed text-[#d4d4d8]">
                  {selectedCompany.companyBio?.trim() ||
                    "No company bio provided during sign-up."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-[11px] text-[#71717a]">
              <span>Joined {formatDate(selectedCompany.createdAt)}</span>
              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-[#e4e4e7]"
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