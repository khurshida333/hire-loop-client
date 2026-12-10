import Image from "next/image"
import {
  BookmarkIcon,
  BriefcaseBusinessIcon,
  CheckIcon,
  SparklesIcon,
} from "lucide-react"

import ctaBackground from "@/app/images/cta-bg.png"

const highlights = [
  {
    icon: BriefcaseBusinessIcon,
    label: "Apply to vetted companies that are hiring.",
  },
  {
    icon: BookmarkIcon,
    label: "Track every application from one dashboard.",
  },
  {
    icon: SparklesIcon,
    label: "Get matched with roles that fit your skills.",
  },
]

function AuthAside() {
  return (
    <aside className="relative hidden min-h-[600px] overflow-hidden rounded-3xl border border-white/10 bg-[#05030f] lg:block">
      <Image
        src={ctaBackground}
        alt=""
        fill
        sizes="(min-width: 1024px) 45vw, 0px"
        className="scale-110 object-cover object-[50%_22%] opacity-80"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-b from-[#05030f] via-[#05030f]/20 to-[#05030f]"
      />
      <div
        aria-hidden
        className="absolute -top-24 -right-16 size-80 rounded-full bg-brand/30 blur-[120px]"
      />

      <div className="relative flex h-full flex-col justify-between gap-12 p-8 xl:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-sm text-white/80 backdrop-blur">
          <SparklesIcon aria-hidden className="size-4 text-brand" />
          Your next opportunity starts here
        </span>

        <div>
          <h2 className="max-w-sm text-3xl font-semibold tracking-tight text-balance text-white xl:text-4xl">
            Your next role is already looking for you
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-white/60">
            Build a profile in three minutes. The matches start arriving
            tomorrow morning.
          </p>

          <ul className="mt-8 space-y-3.5">
            {highlights.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-3 text-sm text-white/70"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-brand">
                  <Icon aria-hidden className="size-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 text-sm text-white/50">
          <CheckIcon aria-hidden className="size-4 text-brand" />
          Free to join. No credit card required.
        </div>
      </div>
    </aside>
  )
}

export { AuthAside }
