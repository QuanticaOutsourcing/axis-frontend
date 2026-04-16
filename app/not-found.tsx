import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"
import { ThemeProvider } from "@/components/theme-provider"
import { AppSidebar } from "@/components/sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { MobileFooterNav } from "@/components/mobile-footer-nav"
import { DashboardClientWrapper } from "@/components/dashboard-client-wrapper"
import { Toaster } from "@/components/ui/sonner"

export default function NotFound() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <DashboardClientWrapper>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <Header />
            <main className="flex-1 container max-w-7xl mx-auto px-6 pb-20 md:pb-6">
              <div className="py-16">
                <div className="flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
                  <img
                    src="https://cool-casino.s3.amazonaws.com/frontend/not-found-54-54-54.svg"
                    alt="not-found-page-icon"
                    width={240}
                    height={'auto'}
                    className="h-auto mt-10"
                  />
                  
                  <h3 className="text-2xl font-bold tracking-tight font-display">
                    No page found…
                  </h3>
                  
                  <Button asChild className="mt-2">
                    <Link href="/home">Go to Home</Link>
                  </Button>
                </div>
              </div>
            </main>
            <Footer />
          </SidebarInset>
          <MobileFooterNav />
        </SidebarProvider>
      </DashboardClientWrapper>
      <Toaster />
    </ThemeProvider>
  )
}

