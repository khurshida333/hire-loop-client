"use client"

import { useState } from "react"
import {
  SignUpShell,
  sharedFieldClassName,
  sharedLabelClassName,
  type CoreSignUpPayload,
} from "@/components/auth/sign-up-shell"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export function RecruiterSignUpForm() {
  const [companyName, setCompanyName] = useState("")
  const [companyWebsite, setCompanyWebsite] = useState("")
  const [industry, setIndustry] = useState("")
  const [companySize, setCompanySize] = useState("11–50")
  const [headquarters, setHeadquarters] = useState("")
  const [companyBio, setCompanyBio] = useState("")

  async function handleSaveCompanyProfile(core: CoreSignUpPayload) {
    const res = await fetch(`${API_BASE}/companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: core.userId,
        recruiterName: core.name,
        recruiterEmail: core.email,
        logo: core.image,
        role: "recruiter",
        companyName: companyName.trim(),
        companyWebsite: companyWebsite.trim(),
        industry: industry.trim(),
        companySize,
        headquarters: headquarters.trim(),
        companyBio: companyBio.trim(),
      }),
    })

    if (!res.ok) {
      throw new Error("Account created, but failed to save company profile.")
    }
  }

  return (
    <SignUpShell
      role="recruiter"
      eyebrow="Recruiter / Company"
      title="Register your company"
      description="Create a hiring account to publish job listings, review applicants, and manage your company profile."
      submitLabel="Create Company Account"
      nameLabel="Representative full name"
      emailLabel="Work email address"
      emailPlaceholder="you@company.com"
      onAfterSignUp={handleSaveCompanyProfile}
    >
      {({ isBusy }) => (
        <div className="space-y-4 border-t border-white/10 pt-5">
          <p className="text-xs font-semibold tracking-wider text-brand uppercase">
            Company Details
          </p>

          <div className="space-y-2">
            <label htmlFor="companyName" className={sharedLabelClassName}>
              Company / Organization name
            </label>
            <input
              id="companyName"
              type="text"
              required
              disabled={isBusy}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Technologies Ltd."
              className={sharedFieldClassName}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="industry" className={sharedLabelClassName}>
                Industry
              </label>
              <input
                id="industry"
                type="text"
                required
                disabled={isBusy}
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="Software & IT"
                className={sharedFieldClassName}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="companySize" className={sharedLabelClassName}>
                Company size
              </label>
              <select
                id="companySize"
                disabled={isBusy}
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                className={sharedFieldClassName}
              >
                <option value="1–10" className="bg-[#0e0f14]">
                  1–10 employees
                </option>
                <option value="11–50" className="bg-[#0e0f14]">
                  11–50 employees
                </option>
                <option value="51–200" className="bg-[#0e0f14]">
                  51–200 employees
                </option>
                <option value="200+" className="bg-[#0e0f14]">
                  200+ employees
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="headquarters" className={sharedLabelClassName}>
                Headquarters / Location
              </label>
              <input
                id="headquarters"
                type="text"
                required
                disabled={isBusy}
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
                placeholder="Dhaka, Bangladesh"
                className={sharedFieldClassName}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="companyWebsite" className={sharedLabelClassName}>
                Website <span className="text-white/40">(optional)</span>
              </label>
              <input
                id="companyWebsite"
                type="url"
                disabled={isBusy}
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="https://acme.com"
                className={sharedFieldClassName}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="companyBio" className={sharedLabelClassName}>
              Short company bio <span className="text-white/40">(optional)</span>
            </label>
            <textarea
              id="companyBio"
              rows={3}
              disabled={isBusy}
              value={companyBio}
              onChange={(e) => setCompanyBio(e.target.value)}
              placeholder="What does your company build, and what kind of talent do you hire?"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-sm text-white transition-colors outline-none placeholder:text-white/40 hover:border-white/20 focus:border-brand/70 focus:ring-4 focus:ring-brand/15 disabled:opacity-60"
            />
          </div>
        </div>
      )}
    </SignUpShell>
  )
}