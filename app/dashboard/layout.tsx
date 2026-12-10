import React from "react"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "@/app/components/DashboardSidebar"

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider className="min-h-svh bg-[#090a0d] text-white">
      <DashboardSidebar />
      <main className="min-w-0 flex-1 bg-[#090a0d]">
        <div className="flex h-12 items-center border-b border-white/[0.07] px-4 lg:hidden">
          <SidebarTrigger />
        </div>
        {children}
      </main>
    </SidebarProvider>
  )
}

export default DashboardLayout