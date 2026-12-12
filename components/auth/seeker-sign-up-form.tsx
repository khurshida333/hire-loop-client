"use client"

import { useState } from "react"
import {
  SignUpShell,
  sharedFieldClassName,
  sharedLabelClassName,
  type CoreSignUpPayload,
} from "@/components/auth/sign-up-shell"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export function SeekerSignUpForm() {
  const [headline, setHeadline] = useState("")
  const [phone, setPhone] = useState("")
  const [location, setLocation] = useState("")
  const [experienceLevel, setExperienceLevel] = useState("Fresher / Entry-Level")
  const [skillsInput, setSkillsInput] = useState("")
  const [education, setEducation] = useState("")
  const [summary, setSummary] = useState("")
  const [portfolioUrl, setPortfolioUrl] = useState("")

  async function handleSaveSeekerProfile(core: CoreSignUpPayload) {
    const skills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)

    const res = await fetch(`${API_BASE}/seekers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: core.userId,
        name: core.name,
        email: core.email,
        image: core.image,
        role: "seeker",
        autoResume: {
          headline: headline.trim(),
          phone: phone.trim(),
          location: location.trim(),
          experienceLevel,
          skills,
          education: education.trim(),
          summary: summary.trim(),
          portfolioUrl: portfolioUrl.trim(),
        },
      }),
    })

    if (!res.ok) {
      throw new Error("Account created, but failed to save seeker profile.")
    }
  }

  return (
    <SignUpShell
      role="seeker"
      eyebrow="Job Seeker"
      title="Create your candidate profile"
      description="Fill in your background once — we’ll match you with roles and auto-generate a clean resume anytime."
      submitLabel="Create Seeker Account"
      onAfterSignUp={handleSaveSeekerProfile}
    >
      {({ isBusy }) => (
        <div className="space-y-4 border-t border-white/10 pt-5">
          <p className="text-xs font-semibold tracking-wider text-brand uppercase">
            Auto-Resume Details
          </p>

          <div className="space-y-2">
            <label htmlFor="headline" className={sharedLabelClassName}>
              Professional headline
            </label>
            <input
              id="headline"
              type="text"
              required
              disabled={isBusy}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Full-Stack Web Developer"
              className={sharedFieldClassName}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="location" className={sharedLabelClassName}>
                Current location
              </label>
              <input
                id="location"
                type="text"
                required
                disabled={isBusy}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Dhaka, Bangladesh"
                className={sharedFieldClassName}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="phone" className={sharedLabelClassName}>
                Phone <span className="text-white/40">(optional)</span>
              </label>
              <input
                id="phone"
                type="tel"
                disabled={isBusy}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                className={sharedFieldClassName}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="experienceLevel" className={sharedLabelClassName}>
              Experience level
            </label>
            <select
              id="experienceLevel"
              disabled={isBusy}
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className={sharedFieldClassName}
            >
              <option value="Fresher / Entry-Level" className="bg-[#0e0f14]">
                Fresher / Entry-Level
              </option>
              <option value="1–3 Years" className="bg-[#0e0f14]">
                1–3 Years
              </option>
              <option value="3–5 Years" className="bg-[#0e0f14]">
                3–5 Years
              </option>
              <option value="5+ Years" className="bg-[#0e0f14]">
                5+ Years
              </option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="skills" className={sharedLabelClassName}>
              Key skills <span className="text-white/40">(comma-separated)</span>
            </label>
            <input
              id="skills"
              type="text"
              required
              disabled={isBusy}
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, Next.js, TypeScript, MongoDB"
              className={sharedFieldClassName}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="education" className={sharedLabelClassName}>
              Highest education <span className="text-white/40">(optional)</span>
            </label>
            <input
              id="education"
              type="text"
              disabled={isBusy}
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="B.Sc. in Mathematics / Computer Science (2026)"
              className={sharedFieldClassName}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="portfolioUrl" className={sharedLabelClassName}>
              Portfolio / GitHub / LinkedIn{" "}
              <span className="text-white/40">(optional)</span>
            </label>
            <input
              id="portfolioUrl"
              type="url"
              disabled={isBusy}
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/username"
              className={sharedFieldClassName}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="summary" className={sharedLabelClassName}>
              Professional summary{" "}
              <span className="text-white/40">(optional)</span>
            </label>
            <textarea
              id="summary"
              rows={3}
              disabled={isBusy}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Briefly describe your strengths, projects, and the roles you are targeting..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-sm text-white transition-colors outline-none placeholder:text-white/40 hover:border-white/20 focus:border-brand/70 focus:ring-4 focus:ring-brand/15 disabled:opacity-60"
            />
          </div>
        </div>
      )}
    </SignUpShell>
  )
}