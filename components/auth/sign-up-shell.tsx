"use client"

import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import {
  ArrowLeftIcon,
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "lucide-react"

import { AuthAside } from "@/components/auth/auth-aside"
import { GoogleIcon } from "@/components/auth/google-icon"
import { signIn, signUp } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"

export type AccountRole = "seeker" | "recruiter" | "admin"

export const sharedFieldClassName =
  "h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-base text-white transition-colors outline-none placeholder:text-white/40 hover:border-white/20 focus:border-brand/70 focus:ring-4 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60"

export const sharedIconFieldClassName = cn(sharedFieldClassName, "pl-11")

export const sharedIconClassName =
  "pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-white/40"

export const sharedLabelClassName = "text-sm font-medium text-white/80"

export interface CoreSignUpPayload {
  userId?: string
  name: string
  email: string
  image?: string
  role: AccountRole
}

interface SignUpShellProps {
  role: AccountRole
  eyebrow: string
  title: string
  description: string
  submitLabel: string
  nameLabel?: string
  namePlaceholder?: string
  emailLabel?: string
  emailPlaceholder?: string
  children?: (props: { isBusy: boolean }) => ReactNode
  onAfterSignUp?: (payload: CoreSignUpPayload) => Promise<void>
}

export function SignUpShell({
  role,
  eyebrow,
  title,
  description,
  submitLabel,
  nameLabel = "Full name",
  namePlaceholder = "Alex Sterling",
  emailLabel = "Email address",
  emailPlaceholder = "you@example.com",
  children,
  onAfterSignUp,
}: SignUpShellProps) {
  const router = useRouter()

  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState("")
  const [image, setImage] = useState("")

  const isBusy = isSubmitting || isGoogleLoading

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isBusy) return

    setError(null)
    setIsSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const trimmedImage = image.trim()

    if (!name || !email || password.length < 8) {
      setError("Please fill in all required fields (password min. 8 characters).")
      setIsSubmitting(false)
      return
    }

    try {
      const result = await signUp.email({
        name,
        email,
        password,
        role,
        ...(trimmedImage ? { image: trimmedImage } : {}),
      })

      if (result.error) {
        setError(result.error.message ?? "Something went wrong. Try again.")
        return
      }

      if (onAfterSignUp) {
        await onAfterSignUp({
          userId: result.data?.user?.id,
          name,
          email,
          ...(trimmedImage ? { image: trimmedImage } : {}),
          role,
        })
      }

      router.push(`/dashboard/${role}`)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isBusy) return

    setError(null)
    setIsGoogleLoading(true)

    try {
      const { error: socialError } = await signIn.social({
        provider: "google",
        callbackURL: `/dashboard/${role}`,
      })

      if (socialError) {
        setError(socialError.message ?? "Could not continue with Google.")
        setIsGoogleLoading(false)
      }
    } catch {
      setError("Could not continue with Google.")
      setIsGoogleLoading(false)
    }
  }

  return (
    <main className="relative isolate min-h-[calc(100svh-88px)] overflow-hidden bg-[#010103] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-64 left-1/3 h-[38rem] w-[60rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(92,83,254,0.2),transparent)] blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-[1320px] gap-10 px-4 pt-10 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14 lg:px-8 lg:pt-14 xl:px-[60px]">
        <section className="mx-auto w-full max-w-lg lg:mx-0">
          <Link
            href="/sign-up"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-white/50 transition-colors hover:text-white"
          >
            <ArrowLeftIcon className="size-3.5" />
            Change account type
          </Link>

          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1 text-sm text-brand">
              {eyebrow}
            </span>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-white/60">
              {description}
            </p>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isBusy}
              className="mt-7 inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white px-5 text-base font-semibold text-[#1f1f1f] transition-colors outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-[#010103] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isGoogleLoading ? (
                <Loader2Icon aria-hidden className="size-5 animate-spin" />
              ) : (
                <GoogleIcon className="size-5" />
              )}
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-4">
              <span aria-hidden className="h-px flex-1 bg-white/10" />
              <span className="text-sm text-white/40">
                or register with email
              </span>
              <span aria-hidden className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="name" className={sharedLabelClassName}>
                  {nameLabel}
                </label>
                <div className="relative">
                  <UserIcon aria-hidden className={sharedIconClassName} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={namePlaceholder}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={isBusy}
                    className={sharedIconFieldClassName}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="image" className={sharedLabelClassName}>
                  Profile Image URL{" "}
                  <span className="text-white/40">(optional)</span>
                </label>
                <div className="flex items-center gap-3">
                  <Image
                    src={
                      image.trim() ||
                      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
                        fullName || "HL"
                      )}`
                    }
                    alt="Avatar preview"
                    width={40}
                    height={40}
                    unoptimized
                    className="size-10 shrink-0 rounded-full border border-white/15 object-cover"
                  />
                  <Input
                    id="image"
                    type="url"
                    placeholder="https://example.com/avatar.jpg"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    disabled={isBusy}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className={sharedLabelClassName}>
                  {emailLabel}
                </label>
                <div className="relative">
                  <MailIcon aria-hidden className={sharedIconClassName} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={emailPlaceholder}
                    required
                    disabled={isBusy}
                    className={sharedIconFieldClassName}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className={sharedLabelClassName}>
                  Password
                </label>
                <div className="relative">
                  <LockIcon aria-hidden className={sharedIconClassName} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                    disabled={isBusy}
                    className={cn(sharedIconFieldClassName, "pr-12")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/40 transition-colors outline-none hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {showPassword ? (
                      <EyeOffIcon aria-hidden className="size-5" />
                    ) : (
                      <EyeIcon aria-hidden className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {children ? children({ isBusy }) : null}

              {error ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-200"
                >
                  <CircleAlertIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0"
                  />
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 text-base font-semibold text-brand-foreground shadow-[inset_0_3px_10px_0_rgba(255,255,255,0.2),0_12px_32px_-12px_rgba(92,83,254,0.9)] transition-colors outline-none hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-[#010103] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2Icon aria-hidden className="size-5 animate-spin" />
                ) : null}
                {submitLabel}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-white/50">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-brand transition-colors outline-none hover:text-brand-hover focus-visible:ring-2 focus-visible:ring-brand"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <AuthAside />
      </div>
    </main>
  )
}