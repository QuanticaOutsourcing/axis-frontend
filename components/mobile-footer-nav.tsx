"use client"

import { Home, Gamepad2, ShoppingBag, Menu, Search, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePathname } from "next/navigation"
import Link from "next/link"
// import { BackgroundCircles } from "@/components/ui/shadcn-io/background-circles"
import { useSidebar } from "@/components/ui/sidebar"
import { useAuth } from "@/lib/auth-context"

export function MobileFooterNav() {
  const pathname = usePathname()
  const { toggleSidebar } = useSidebar()
  const { isAuthenticated } = useAuth()

  const navItems = [
    { icon: Home, label: "Home", href: "/home" },
    { icon: Gamepad2, label: "Games", href: "/slots" },
  ]

  const rightNavItems = [

    { icon: Search, label: "Search", href: "/search" },
    { icon: Menu, label: "More", href: "#", onClick: toggleSidebar },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 lg:hidden">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href === "/slots" && pathname.startsWith("/slots")) ||
            (item.href === "/search" && pathname.startsWith("/search"))
          const Icon = item.icon

          return (
            <Link key={item.href} href={item.href} className="flex-1 cursor-pointer">
              <Button
                variant="ghost"
                size="icon"
                className={`w-full h-auto flex flex-col items-center gap-1 py-2 cursor-pointer ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            </Link>
          )
        })}

        <div className="flex-1 flex justify-center relative -mt-6">
          <div className="relative h-12 w-12">
            {/* <BackgroundCircles 
              variant="primary" 
              className="h-full w-full !bg-transparent" 
              title="" 
              description="" 
            /> */}
            <Button
              size="icon"
              variant={pathname.startsWith("/store") || pathname.startsWith("/login") ? "ghost" : "default"}
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 h-17 w-17 rounded-full shadow-lg flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                pathname.startsWith("/store") || pathname.startsWith("/login")
                  ? "bg-[rgba(82,44,77,1)] hover:bg-primary/10 text-primary border-2 border-primary/60" 
                  : "bg-primary hover:bg-primary/90 text-white"
              }`}
              asChild
            >
              <Link href={isAuthenticated ? "/store" : "/login"} className="cursor-pointer">
                {isAuthenticated ? (
                  <ShoppingBag className="h-5 w-5" />
                ) : (
                  <LogIn className="h-5 w-5" />
                )}
                <span className="text-xs font-semibold">{isAuthenticated ? "Buy" : "Login"}</span>
              </Link>
            </Button>
          </div>
        </div>

        {rightNavItems.map((item) => {
          const Icon = item.icon
          const isActive = item.href === "/search" && pathname.startsWith("/search")

          if (item.href === "#") {
            // Handle buttons with onClick (like More button)
            return (
              <div key={item.label} className="flex-1 cursor-pointer">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-full h-auto flex flex-col items-center gap-1 py-2 text-muted-foreground hover:text-foreground cursor-pointer"
                  onClick={item.onClick}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-medium">{item.label}</span>
                </Button>
              </div>
            )
          }

          // Handle Link buttons (like Search button)
          return (
            <Link key={item.href} href={item.href} className="flex-1 cursor-pointer">
              <Button
                variant="ghost"
                size="icon"
                className={`w-full h-auto flex flex-col items-center gap-1 py-2 cursor-pointer ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
