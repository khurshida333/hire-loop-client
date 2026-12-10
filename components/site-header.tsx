"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOutIcon, MenuIcon } from "lucide-react"

import logo from "@/app/images/logo.png"
import { buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "cn"

const getNavItems = (role?: string) => [
  { label: "Browse Jobs", href: "/jobs" },
  { label: "Company", href: "/companies" },
  { label: "Pricing", href: "/pricing" },
  { label: "Dashboard", href: `/dashboard/${role || "seeker"}` },
]

const ctaClassName = cn(
  buttonVariants({ size: "lg" }),
  "h-[52px] rounded-xl bg-brand px-6 text-lg font-medium text-brand-foreground",
  "shadow-[inset_0_3px_10px_0_rgba(255,255,255,0.2)] hover:bg-brand-hover"
)

function Brand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="HireLoop home"
      className={cn(
        "shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
    >
      <Image
        src={logo}
        alt="HireLoop"
        loading="eager"
        className="h-8 w-auto lg:h-11"
      />
    </Link>
  )
}

function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const user = session?.user
  const displayName = user?.name?.trim() || user?.email?.split("@")[0]
  const navItems = getNavItems(user?.role)

  async function handleSignOut() {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/")
          router.refresh()
        },
      },
    })
  }

  return (
    <header className="w-full bg-[#010103] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6 xl:px-[60px]">
      <div
        className={cn(
          "mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4",
          "rounded-2xl border border-white/[0.07] bg-nav pr-2 pl-4 text-nav-foreground",
          "shadow-[0_1px_2px_rgba(0,0,0,0.28)] lg:h-[74px] lg:pl-6"
        )}
      >
        <Brand />

        <nav aria-label="Main" className="hidden items-center gap-3 lg:flex">
          <ul className="flex items-center gap-10">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="rounded-md text-base text-white/90 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <span
            aria-hidden
            className="flex h-6 w-6 items-center justify-center"
          >
            <span className="h-6 w-px bg-white/40" />
          </span>

          {isPending ? (
            <div
              aria-hidden
              className="h-[52px] w-44 animate-pulse rounded-xl bg-white/5"
            />
          ) : user ? (
            <div className="flex items-center gap-3 pl-2">
              <span className="text-base font-medium text-white/90">
                Welcome, <span className="font-semibold text-white">{displayName}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-[52px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/80 transition-colors outline-none hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-brand"
              >
                <LogOutIcon aria-hidden className="size-4" />
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="inline-flex h-[52px] items-center rounded-xl px-6 text-lg font-semibold text-brand transition-colors outline-none hover:bg-white/5 hover:text-brand focus-visible:ring-2 focus-visible:ring-brand"
              >
                Sign In
              </Link>
              <Link href="/sign-up" className={cn(ctaClassName, "ml-1")}>
                Get Started
              </Link>
            </>
          )}
        </nav>

        <Sheet>
          <SheetTrigger
            className="inline-flex size-10 items-center justify-center rounded-lg text-white transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
            aria-label="Open navigation menu"
          >
            <MenuIcon className="size-5" />
          </SheetTrigger>

          <SheetContent
            side="right"
            className="w-[min(88vw,22rem)] border-l border-white/10 bg-[#141418] p-0 text-white data-[side=right]:w-[min(88vw,22rem)] sm:max-w-sm"
          >
            <SheetHeader className="flex-row items-center border-b border-white/10 py-4 pr-14 pl-5">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Browse the main sections of HireLoop.
              </SheetDescription>
              <Brand />
            </SheetHeader>

            <nav
              aria-label="Mobile"
              className="flex flex-1 flex-col gap-1 px-3 py-4"
            >
              {navItems.map((item) => (
                <SheetClose
                  key={item.href}
                  nativeButton={false}
                  render={<Link href={item.href} />}
                  className="rounded-lg px-3 py-2.5 text-base text-white/90 transition-colors outline-none hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {item.label}
                </SheetClose>
              ))}
            </nav>

            <SheetFooter className="gap-3 border-t border-white/10 p-4">
              {isPending ? (
                <div
                  aria-hidden
                  className="h-12 w-full animate-pulse rounded-xl bg-white/5"
                />
              ) : user ? (
                <>
                  <p className="px-1 text-center text-base font-medium text-white/90">
                    Welcome,{" "}
                    <span className="font-semibold text-white">{displayName}</span>
                  </p>
                  <SheetClose
                    nativeButton={true}
                    render={<button type="button" onClick={handleSignOut} />}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] text-base font-medium text-white/90 transition-colors outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <LogOutIcon aria-hidden className="size-4" />
                    Sign out
                  </SheetClose>
                </>
              ) : (
                <>
                  <SheetClose
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                    className="inline-flex h-12 w-full items-center justify-center rounded-xl text-lg font-semibold text-brand transition-colors outline-none hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    Sign In
                  </SheetClose>
                  <SheetClose
                    nativeButton={false}
                    render={<Link href="/sign-up" />}
                    className={cn(ctaClassName, "w-full")}
                  >
                    Get Started
                  </SheetClose>
                </>
              )}
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export { SiteHeader }