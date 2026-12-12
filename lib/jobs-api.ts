export type JobType = "Full-time" | "Part-time" | "Contract" | "Internship"
export type JobFrequency = "per hour" | "per month" | "per year"
export type PayFrequency = JobFrequency
export type JobStatus = "Active" | "Expired"

export interface JobRecord {
  _id: string
  title: string
  companyName: string
  category: string
  jobType: JobType
  isRemote: boolean
  location: string
  deadline: string | null
  minSalary: number | null
  maxSalary: number | null
  frequency: PayFrequency
  responsibilities: string
  qualifications: string
  recruiterId?: string | null
  applicantsCount?: number
  status?: JobStatus
  createdAt?: string
  updatedAt?: string
}

export type JobPayload = {
  title: string
  companyName: string
  category: string
  jobType: JobType
  isRemote: boolean
  location: string
  deadline: string
  minSalary: number | null
  maxSalary: number | null
  frequency: PayFrequency
  responsibilities: string
  qualifications: string
  recruiterId?: string | null
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000"

export async function fetchJobs(params?: {
  recruiterId?: string
  status?: string
}): Promise<JobRecord[]> {
  const search = new URLSearchParams()
  if (params?.recruiterId) search.set("recruiterId", params.recruiterId)
  if (params?.status) search.set("status", params.status)

  const query = search.toString() ? `?${search.toString()}` : ""
  const res = await fetch(`${API_BASE}/jobs${query}`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error("Failed to load job posts")
  }
  return res.json()
}

export async function fetchJobById(id: string): Promise<JobRecord> {
  const res = await fetch(`${API_BASE}/jobs/${id}`, { cache: "no-store" })
  if (!res.ok) {
    throw new Error("Failed to load job post")
  }
  return res.json()
}

export async function createJob(payload: JobPayload): Promise<JobRecord> {
  const res = await fetch(`${API_BASE}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || "Failed to publish job")
  }
  return data
}

export async function updateJob(
  id: string,
  payload: Partial<JobPayload> & { status?: JobStatus }
): Promise<JobRecord> {
  const res = await fetch(`${API_BASE}/jobs/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  
  
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || "Failed to update job")
  }
  return data
}
export function isJobActive(job: JobRecord): boolean {
  if (job.status && job.status !== "Active") return false
  if (!job.deadline) return true

  const deadlineDate = new Date(job.deadline)
  if (Number.isNaN(deadlineDate.getTime())) return true

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return deadlineDate >= today
}

export async function deleteJob(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/jobs/${id}`, {
    method: "DELETE",
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "Failed to delete job")
  }
}