export type ApplicationStatus =
  | "New"
  | "Reviewing"
  | "Interviewing"
  | "Hired"
  | "Rejected"

export interface ApplicationRecord {
  _id: string
  jobId: string
  applicantId?: string | null
  candidateName: string
  email: string
  role: string
  department?: string
  location?: string
  experience?: string
  matchScore?: number
  resumeUrl?: string | null
  coverNote?: string
  status: ApplicationStatus
  createdAt?: string
  updatedAt?: string
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000"

export async function fetchApplications(params?: {
  jobId?: string
  applicantId?: string
  status?: string
}): Promise<ApplicationRecord[]> {
  const search = new URLSearchParams()
  if (params?.jobId) search.set("jobId", params.jobId)
  if (params?.applicantId) search.set("applicantId", params.applicantId)
  if (params?.status) search.set("status", params.status)

  const query = search.toString() ? `?${search.toString()}` : ""
  const res = await fetch(`${API_BASE}/applications${query}`, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to load applications")
  }
  return res.json()
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<ApplicationRecord> {
  const res = await fetch(`${API_BASE}/applications/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || "Failed to update application status")
  }
  return data
}