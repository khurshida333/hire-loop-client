import Image from "next/image"
import Link from "next/link"
import { MapPinIcon, SearchIcon, SparklesIcon } from "lucide-react"

import globe from "@/app/images/globe.png"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"

const popularSearches = [
  { label: "Design", query: "designer" },
  { label: "Engineering", query: "engineer" },
  { label: "Marketing", query: "marketing" },
  { label: "Product", query: "product manager" },
  { label: "Remote", query: "remote" },
]

const searchButtonClassName = cn(
  buttonVariants({ size: "lg" }),
  "h-12 w-full gap-2 rounded-xl bg-brand px-0 text-base font-semibold text-brand-foreground",
  "shadow-[inset_0_3px_10px_0_rgba(255,255,255,0.2),0_12px_32px_-12px_rgba(92,83,254,0.9)]",
  "hover:bg-brand-hover sm:w-12"
)

const fieldClassName =
  "flex min-w-0 items-center gap-3 rounded-xl px-3.5 py-2.5 transition-colors focus-within:bg-white/[0.06] sm:py-2"

const inputClassName =
  "w-full min-w-0 bg-transparent text-base text-white outline-none placeholder:text-white/40"

function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#010103] text-white">
      {/* Ambient brand glow behind the headline */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute -top-48 left-1/2 h-[36rem] w-[70rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(92,83,254,0.22),transparent)] blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-24 xl:px-[60px]">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-sm text-white/70 backdrop-blur">
            <SparklesIcon aria-hidden className="size-4 text-brand" />
            Curated roles from world-class teams
          </span>

          <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Find Your{" "}
            <span className="bg-linear-to-r from-[#b3afff] via-[#8880ff] to-brand bg-clip-text text-transparent">
              Dream Job
            </span>{" "}
            Today
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
            HireLoop connects top talent with world-class companies. Browse
            thousands of curated opportunities and land your next role.
          </p>

          <form
            action="/jobs"
            method="get"
            role="search"
            className="mt-9 w-full"
          >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:flex-row sm:items-center">
              <label className={cn(fieldClassName, "sm:flex-1")}>
                <SearchIcon
                  aria-hidden
                  className="size-5 shrink-0 text-white/40"
                />
                <span className="sr-only">Job title or keyword</span>
                <input
                  name="q"
                  type="search"
                  autoComplete="off"
                  placeholder="Job title or keyword"
                  className={inputClassName}
                />
              </label>

              <div
                aria-hidden
                className="hidden h-7 w-px bg-white/10 sm:block"
              />

              <label className={cn(fieldClassName, "sm:w-52")}>
                <MapPinIcon
                  aria-hidden
                  className="size-5 shrink-0 text-white/40"
                />
                <span className="sr-only">Location</span>
                <input
                  name="location"
                  type="text"
                  autoComplete="off"
                  placeholder="City or remote"
                  className={inputClassName}
                />
              </label>

              <button
                type="submit"
                aria-label="Search jobs"
                className={searchButtonClassName}
              >
                <SearchIcon aria-hidden className="size-5" />
              </button>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-white/50">
            <span className="mr-1">Popular:</span>
            {popularSearches.map((item) => (
              <Link
                key={item.label}
                href={`/jobs?q=${encodeURIComponent(item.query)}`}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-sm text-white/70 transition-colors outline-none hover:border-white/25 hover:bg-white/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-brand"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Planet horizon */}
      <div
        aria-hidden
        className="relative mt-12 h-[240px] w-full sm:mt-16 sm:h-[270px] lg:h-[320px]"
      >
        {/* Bloom spreading out from the horizon */}
        <div className="pointer-events-none absolute top-12 left-1/2 -z-10 h-[560px] w-[160%] max-w-none -translate-x-1/2 -translate-y-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(92,83,254,0.32),rgba(92,83,254,0.12)_55%,transparent_78%)] blur-3xl" />
        <div className="pointer-events-none absolute top-12 left-1/2 -z-10 h-[300px] w-[110%] max-w-none -translate-x-1/2 -translate-y-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(132,124,255,0.34),transparent_72%)] blur-2xl" />

        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={globe}
            alt=""
            fill
            priority
            sizes="100vw"
            className="[mask-image:linear-gradient(to_bottom,transparent,black_28%)] object-cover object-[50%_72%] sm:object-[50%_62%] lg:object-[50%_54%]"
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-[#010103] to-transparent" />
        </div>
      </div>
    </section>
  )
}

export { HeroSection }
