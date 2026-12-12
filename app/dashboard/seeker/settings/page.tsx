"use client"

import { useRef, useState } from "react"
import { FileText, User, X } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { updateSeekerProfile, updateSeekerResume } from "@/lib/seeker-api"

const inputClass =
  "h-10 w-full rounded-lg border border-white/[0.06] bg-[#18191f] px-3.5 text-xs text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"

export default function SeekerSettingsPage() {
  const { data: session } = useSession()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [headline, setHeadline] = useState("")
  const [bio, setBio] = useState("")
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState("")
  const [resumeName, setResumeName] = useState<string | null>(null)
  const [resumeMeta, setResumeMeta] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleSkillKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      const trimmed = skillInput.trim()
      if (!trimmed) return
      if (!skills.includes(trimmed)) {
        setSkills((prev) => [...prev, trimmed])
      }
      setSkillInput("")
    }
  }

  function handleRemoveSkill(skill: string) {
    setSkills((prev) => prev.filter((s) => s !== skill))
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
    const meta = `Uploaded just now • ${sizeMb} MB`
    setResumeName(file.name)
    setResumeMeta(meta)
    setError(null)

    if (session?.user?.id) {
      try {
        await updateSeekerResume(session.user.id, {
          resumeName: file.name,
          resumeMeta: meta,
        })
        setFeedback(`Saved resume "${file.name}" to your profile.`)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to save resume metadata"
        )
      }
    } else {
      setFeedback(`Selected resume: ${file.name}`)
    }
  }

  async function handleRemoveResume() {
    setResumeName(null)
    setResumeMeta(null)
    if (session?.user?.id) {
      try {
        await updateSeekerResume(session.user.id, { resumeName: null })
      } catch {
        // ignore if offline
      }
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    if (!session?.user?.id) {
      setError("You must be signed in to save profile changes.")
      return
    }

    setSaving(true)
    try {
      await updateSeekerProfile(session.user.id, {
        ...(fullName.trim() ? { name: fullName.trim() } : {}),
        ...(email.trim() ? { email: email.trim() } : {}),
      })
      setFeedback("Profile information saved.")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile"
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDetailsSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setFeedback(null)

    if (!session?.user?.id) {
      setError("You must be signed in to save professional details.")
      return
    }

    setSaving(true)
    try {
      await updateSeekerProfile(session.user.id, {
        headline: headline.trim(),
        bio: bio.trim(),
        skills,
      })
      setFeedback("Professional details saved.")
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save professional details"
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-svh bg-[#090a0d] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-[1160px] space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Settings
          </h1>
          <p className="mt-1 text-xs text-[#8e929b] sm:text-sm">
            Manage your account details and professional profile.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-200"
          >
            {error}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-[#5c53fe]/30 bg-[#5c53fe]/10 px-4 py-2.5 text-xs text-[#c7d2fe]">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <form
              onSubmit={handleProfileSave}
              className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#111216] p-6"
            >
              <h2 className="text-base font-semibold text-white">
                Profile Information
              </h2>

              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-full border border-white/10 bg-[#18191f] text-[#a1a1aa]">
                  <User className="size-6" />
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback("Avatar upload endpoint ready when needed.")
                    }
                    className="h-8 rounded-lg border border-white/10 bg-[#18191f] px-3 text-xs font-medium text-white transition-colors hover:bg-[#20222a]"
                  >
                    Change Avatar
                  </button>
                  <p className="mt-1.5 text-[11px] text-[#71717a]">
                    JPG, GIF or PNG. Max size of 5MB.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#d4d4d8]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#d4d4d8]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Update Profile"}
                </button>
              </div>
            </form>

            <form
              onSubmit={handleDetailsSave}
              className="space-y-5 rounded-2xl border border-white/[0.06] bg-[#111216] p-6"
            >
              <h2 className="text-base font-semibold text-white">
                Professional Details
              </h2>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#d4d4d8]">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#d4d4d8]">
                  Bio
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short summary about your experience..."
                  className="w-full rounded-lg border border-white/[0.06] bg-[#18191f] p-3.5 text-xs leading-relaxed text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-[#5c53fe]/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#d4d4d8]">
                  Skills
                </label>
                <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-white/[0.06] bg-[#18191f] px-2.5 py-1.5 focus-within:border-[#5c53fe]/70">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded bg-[#262832] px-2 py-0.5 text-[11px] font-medium text-white"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-[#a1a1aa] hover:text-white"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="Add a skill and press Enter..."
                    className="min-w-[140px] flex-1 bg-transparent px-1 py-0.5 text-xs text-white placeholder:text-[#71717a] outline-none"
                  />
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 rounded-lg bg-white px-4 text-xs font-semibold text-[#090a0d] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Details"}
                </button>
              </div>
            </form>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/[0.06] bg-[#111216] p-6">
              <h2 className="text-base font-semibold text-white">Resume</h2>
              <p className="mt-1 text-xs text-[#8e929b]">
                Upload your most recent resume to enable one-click applications.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mt-5 rounded-xl border border-dashed border-white/10 bg-[#18191f]/50 p-6 text-center">
                <FileText className="mx-auto size-6 text-[#8e929b]" />
                {resumeName ? (
                  <>
                    <p className="mt-3 text-xs font-semibold text-white">
                      {resumeName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#71717a]">
                      {resumeMeta}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-xs font-medium text-[#d4d4d8]">
                      No resume uploaded yet
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#71717a]">
                      PDF, DOC, or DOCX
                    </p>
                  </>
                )}

                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 rounded-lg border border-white/10 bg-[#1c1e26] px-3 text-xs font-medium text-white transition-colors hover:bg-[#262832]"
                  >
                    {resumeName ? "Replace" : "Upload"}
                  </button>
                  {resumeName && (
                    <button
                      type="button"
                      onClick={handleRemoveResume}
                      className="h-8 rounded-lg border border-white/10 bg-[#18191f] px-3 text-xs font-medium text-[#8e929b] transition-colors hover:text-red-400"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}