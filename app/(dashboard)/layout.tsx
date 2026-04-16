import type React from "react"
import { ThemeProvider } from "@/components/theme-provider"
import { AppSidebar } from "@/components/sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { MobileFooterNav } from "@/components/mobile-footer-nav"
import { DashboardClientWrapper } from "@/components/dashboard-client-wrapper"
import { Toaster } from "@/components/ui/sonner"

export default function DashboardLayout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal?: React.ReactNode
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <DashboardClientWrapper>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <Header />
            <main className="flex-1 container max-w-7xl mx-auto px-4 md:px-6 pb-6 md:pb-6">{children}</main>
            <Footer />
          </SidebarInset>
          <MobileFooterNav />
        </SidebarProvider>
        {modal}
      </DashboardClientWrapper>
      <Toaster />
    </ThemeProvider>
  )
}
