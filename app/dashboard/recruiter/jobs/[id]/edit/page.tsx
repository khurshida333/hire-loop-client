"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import { RecruiterJobForm } from "@/app/dashboard/recruiter/job-form"
import { fetchJobById, type JobRecord } from "@/lib/jobs-api"

function InvalidJobState({ message }: { message: string }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-[#090a0d] px-6 text-center">
      <p className="text-sm font-medium text-red-300">{message}</p>
      <Link
        href="/dashboard/recruiter/jobs"
        className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-[#111216] px-4 text-xs font-medium text-white transition-colors hover:bg-[#18191f]"
      >
        <ArrowLeft className="size-3.5" />
        <span>Back to Manage Jobs</span>
      </Link>
    </div>
  )
}

function EditJobContent({ id }: { id: string }) {
  const [job, setJob] = useState<JobRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    fetchJobById(id)
      .then((data) => {
        if (!active) return
        setJob(data ?? null)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load job")
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-[#090a0d] text-sm text-[#8e929b]">
        <Loader2 className="mr-2 size-4 animate-spin text-[#818cf8]" />
        Loading job details...
      </div>
    )
  }

  if (error || !job) {
    return <InvalidJobState message={error || "Job post not found."} />
  }

  return <RecruiterJobForm mode="edit" jobId={job._id} initialJob={job} />
}

export default function EditJobPage() {
  const params = useParams<{ id?: string | string[] }>()
  const rawId = params?.id
  const id = Array.isArray(rawId) ? rawId[0] : rawId

  if (!id) {
    return <InvalidJobState message="Invalid job ID." />
  }

  return <EditJobContent key={id} id={id} />
}