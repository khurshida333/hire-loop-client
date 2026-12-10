"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bookmark,
  Briefcase,
  Building2,
  CreditCard,
  FileText,
  LayoutGrid,
  LogOut,
  PlusCircle,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react"

import logo from "@/app/images/logo.png"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { signOut, useSession } from "@/lib/auth-client"

type Role = "seeker" | "recruiter" | "admin"

type NavItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
}

const menuItemsByRole: Record<Role, NavItem[]> = {
  seeker: [
    { id: "dashboard", name: "Dashboard", url: "/dashboard/seeker", icon: LayoutGrid },
    { id: "jobs", name: "Jobs", url: "/dashboard/seeker/jobs", icon: Briefcase },
    { id: "saved-jobs", name: "Saved Jobs", url: "/dashboard/seeker/saved-jobs", icon: Bookmark },
    { id: "applications", name: "Applications", url: "/dashboard/seeker/applications", icon: FileText },
    { id: "billing", name: "Billing", url: "/dashboard/seeker/billing", icon: CreditCard },
    { id: "settings", name: "Settings", url: "/dashboard/seeker/settings", icon: Settings },
  ],
 recruiter: [
    { id: "dashboard", name: "Dashboard", url: "/dashboard/recruiter", icon: LayoutGrid },
    { id: "add-job", name: "Add Job", url: "/dashboard/recruiter/add-job", icon: PlusCircle },
    { id: "manage-jobs", name: "Manage Jobs", url: "/dashboard/recruiter/jobs", icon: Briefcase },
    { id: "applications", name: "Applications", url: "/dashboard/recruiter/applications", icon: FileText },
    { id: "settings", name: "Settings", url: "/dashboard/recruiter/settings", icon: Settings },
  ],
  admin: [
    { id: "dashboard", name: "Dashboard", url: "/dashboard/admin", icon: LayoutGrid },
    { id: "users", name: "Users", url: "/dashboard/admin/users", icon: Users },
    { id: "companies", name: "Companies", url: "/dashboard/admin/companies", icon: Building2 },
    { id: "jobs", name: "Jobs", url: "/dashboard/admin/jobs", icon: Briefcase },
    { id: "payments", name: "Payments", url: "/dashboard/admin/payments", icon: CreditCard },
    { id: "settings", name: "Settings", url: "/dashboard/admin/settings", icon: Settings },
  ],
}

function getInitials(name?: string | null) {
  if (!name) return "AS"
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function UserAvatar({ name, image }: { name: string; image?: string | null }) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name}
        width={36}
        height={36}
        className="size-9 shrink-0 rounded-full object-cover ring-1 ring-white/15"
      />
    )
  }

  return (
    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1b2234] text-xs font-semibold text-[#60a5fa] ring-1 ring-white/10">
      {getInitials(name)}
    </div>
  )
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data, isPending } = useSession()

  const pathRole = pathname.split("/")[2]
  const sessionRole = (data?.user as { role?: Role } | undefined)?.role
  const role: Role =
    pathRole === "admin" || pathRole === "recruiter" || pathRole === "seeker"
      ? pathRole
      : sessionRole || "seeker"

  const defaultNames: Record<Role, string> = {
    seeker: "Seeker Portal",
    recruiter: "Alex Sterling",
    admin: "Alex Rivera",
  }

  const userName = isPending ? defaultNames[role] : data?.user?.name || defaultNames[role]
  const userImage = data?.user?.image
  const items = menuItemsByRole[role]
  const rootUrl = `/dashboard/${role}`

  async function handleLogout() {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/sign-in")
          router.refresh()
        },
      },
    })
  }

  return (
    <Sidebar className="border-r border-white/[0.07] bg-[#050507] text-[#e5e7eb]">
      <SidebarHeader className="gap-6 bg-[#050507] px-6 pt-8 pb-5">
        <Link
          href="/"
          className="mx-auto flex w-fit flex-col items-center gap-1.5 text-center"
        >
          <Image
            src={logo}
            alt="HireLoop"
            width={185}
            height={44}
            priority
            className="h-11 w-auto object-contain"
          />
          {role === "admin" && (
            <span className="text-[11px] font-medium text-[#71717a]">
              Admin Console
            </span>
          )}
        </Link>
        {role === "seeker" && (
          <div className="rounded-xl border border-white/[0.07] bg-[#0d0e13] px-3 py-2.5">
            <div className="flex items-center gap-3">
              <UserAvatar name="Seeker Portal" image={userImage} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-white">
                  Seeker Portal
                </p>
                <p className="truncate text-[11px] text-[#71717a]">
                  Professional Tier
                </p>
              </div>
            </div>
          </div>
        )}

        {role === "recruiter" && (
          <div className="rounded-xl border border-white/[0.07] bg-[#0d0e13] px-3 py-3">
            <div className="flex items-start gap-3">
              <UserAvatar name={userName} image={userImage} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-white">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-[#71717a]">
                  Recruiter
                </p>
                <span className="mt-2 inline-flex items-center rounded-full border border-[#6366f1]/30 bg-[#312e81]/45 px-2.5 py-0.5 text-[10px] font-medium text-[#a5b4fc]">
                  Premium account
                </span>
              </div>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="bg-[#050507] px-3">
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {items?.map((item) => {
                const Icon = item.icon
                const isActive =
                  item.url === rootUrl
                    ? pathname === rootUrl
                    : pathname === item.url || pathname.startsWith(`${item.url}/`)

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      isActive={isActive}
                      className={
                        isActive
                          ? "relative h-9 rounded-lg bg-[#161820] px-3 text-[13px] font-medium text-white hover:bg-[#161820] hover:text-white data-[active=true]:bg-[#161820] data-[active=true]:text-white"
                          : "relative h-9 rounded-lg px-3 text-[13px] font-medium text-[#8e929b] hover:bg-white/[0.03] hover:text-[#d4d4d8]"
                      }
                    >
                      {isActive && (
                        <span
                          aria-hidden
                          className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-[#3b82f6]"
                        />
                      )}
                      <Icon
                        className={
                          isActive
                            ? "size-4 shrink-0 text-[#3b82f6]"
                            : "size-4 shrink-0 text-[#71717a]"
                        }
                      />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-2.5 bg-[#050507] px-3.5 pb-4">
        {role === "seeker" && (
          <Link
            href="/dashboard/seeker/resume"
            className="flex h-9 w-full items-center justify-center rounded-lg bg-[#e5e7eb] px-3 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white"
          >
            Post Resume
          </Link>
        )}

        {role === "admin" && (
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0a0b0e] px-3 py-2.5">
            <UserAvatar name={userName} image={userImage} />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {userName}
              </p>
              <p className="truncate text-[11px] text-[#71717a]">
                Super Admin
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-9 w-full items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-[#8e929b] transition-colors hover:bg-white/[0.03] hover:text-white"
        >
          <LogOut className="size-4 shrink-0 text-[#71717a]" />
          <span>Sign Out</span>
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}