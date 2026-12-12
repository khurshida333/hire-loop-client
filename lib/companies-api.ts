const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"

export interface CompanyRecord {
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

export async function fetchCompanies(): Promise<CompanyRecord[]> {
  const res = await fetch(`${API_BASE}/companies`, { cache: "no-store" })
  if (!res.ok) {
    throw new Error(`Failed to fetch companies (${res.status})`)
  }
  const data: unknown = await res.json()
  return Array.isArray(data) ? (data as CompanyRecord[]) : []
}

export async function fetchCompanyByEmail(
  email: string
): Promise<CompanyRecord | null> {
  const normalizedEmail = email.trim().toLowerCase()
  if (!normalizedEmail) return null

  const res = await fetch(
    `${API_BASE}/companies/${encodeURIComponent(normalizedEmail)}`,
    { cache: "no-store" }
  )

  if (res.status === 404) {
    return null
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch company profile (${res.status})`)
  }

  return (await res.json()) as CompanyRecord
}