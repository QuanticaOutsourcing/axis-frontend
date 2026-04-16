"use client"

import { User, Bell, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchBar } from "@/app/(shared)/components/SearchBar"
import Link from "next/link"
import { PlatformLogo } from "@/components/platform-logo"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/lib/auth-context"
import { useRouter, usePathname } from "next/navigation"
import { CurrencySwitcher } from "@/components/currency-switcher"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

export function Header() {
  const { user, isAuthenticated } = useAuth()
  const pathname = usePathname()
  const isSearchPage = pathname === "/search"

  return (
    <header className="border-b bg-nav z-10">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3 lg:gap-6">
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <SidebarTrigger className="hidden md:hidden size-11 p-3" />
            <PlatformLogo showText={false} />
          </div>
          <div className="flex-1 flex justify-start">
            {!isSearchPage && (
              <div className="hidden sm:block">
                <SearchBar />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 sm:gap-3">
            {isAuthenticated && (
              <CurrencySwitcher />
            )}
            {/* {isAuthenticated && (
              <Button variant="ghost" size="icon" className="hidden sm:flex">
                <Bell className="h-5 w-5" />
              </Button>
            )} */}
            {isAuthenticated && (
              <Link href="/store" className="cursor-pointer">
                <Button className="font-bold uppercase font-display text-xs sm:text-sm px-2 sm:px-4 cursor-pointer border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)]">
                  Get Coins
                </Button>
              </Link>
            )}
            {isAuthenticated ? (
              <UserMenu />
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="none"
                    size="sm"
                    className="cursor-pointer hover:bg-primary/10 font-semibold font-display h-8 px-3 md:h-10 md:px-6 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]"
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="sm"
                    className="font-semibold cursor-pointer font-display h-8 px-3 md:h-10 md:px-6"
                  >
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

function UserMenu() {
  const { logout } = useAuth()
  const router = useRouter()
  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      router.push("/home")
    }
  }
  return (
    <DropdownMenu>
      {/* <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="User menu" className="hidden sm:flex">
          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted border border-border/50">
            <User className="h-5 w-5" />
          </div>
        </Button>
      </DropdownMenuTrigger> */}
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <Link href="/my-account">
          <DropdownMenuItem className="cursor-pointer">
            <Settings className="h-4 w-4" />
            My Account
          </DropdownMenuItem>
        </Link>
        <Link href="/my-profile-details">
          <DropdownMenuItem className="cursor-pointer">Profile Details</DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" className="cursor-pointer" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
