export interface SavedJobRecord {
  _id: string
  userId?: string | null
  jobId: string
  title: string
  company: string
  category: string
  location: string
  compensation: string
  createdAt?: string
}

export type SeekerApplicationStatus =
  | "New"
  | "Reviewing"
  | "Interviewing"
  | "Hired"
  | "Rejected"

export interface SeekerApplicationRecord {
  _id: string
  jobId: string
  applicantId?: string | null
  candidateName: string
  email: string
  role: string
  department?: string
  location?: string
  experience?: string
  status: SeekerApplicationStatus
  createdAt?: string
  updatedAt?: string
}

export interface SeekerProfilePayload {
  name?: string
  email?: string
  headline?: string
  bio?: string
  skills?: string[]
}

export interface SeekerResumePayload {
  resumeName: string | null
  resumeMeta?: string | null
  resumeUrl?: string | null
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000"

export async function fetchSavedJobs(userId?: string): Promise<SavedJobRecord[]> {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : ""
  const res = await fetch(`${API_BASE}/saved-jobs${query}`, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to load saved jobs")
  return res.json()
}

export async function removeSavedJob(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/saved-jobs/${id}`, { method: "DELETE" })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to remove saved job")
  }
}

export async function applyToJob(payload: {
  jobId: string
  applicantId?: string | null
  candidateName: string
  email: string
  role: string
  location?: string
}): Promise<void> {
  const res = await fetch(`${API_BASE}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to submit application")
  }
}

export async function fetchSeekerApplications(params?: {
  applicantId?: string
  email?: string
}): Promise<SeekerApplicationRecord[]> {
  const search = new URLSearchParams()
  if (params?.applicantId) search.set("applicantId", params.applicantId)
  const query = search.toString() ? `?${search.toString()}` : ""
  const res = await fetch(`${API_BASE}/applications${query}`, {
    cache: "no-store",
  })
  if (!res.ok) throw new Error("Failed to load applications")
  return res.json()
}

export async function updateSeekerProfile(
  userId: string,
  payload: SeekerProfilePayload
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/user/${encodeURIComponent(userId)}/profile`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  )
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to update profile")
  }
}

export async function updateSeekerResume(
  userId: string,
  payload: SeekerResumePayload
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/user/${encodeURIComponent(userId)}/resume`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  )
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to update resume")
  }
}