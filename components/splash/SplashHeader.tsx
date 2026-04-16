"use client"

import { useState, useEffect } from "react"
import { Bell, User, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { PlatformLogo } from "@/components/platform-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

export function SplashHeader() {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, isAuthenticated } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`fixed w-full max-w-[95vw] xl:max-w-[1300px] md:mx-auto left-1/2 transform -translate-x-1/2 bg-nav/95 dark:bg-nav/70 backdrop-blur-xl z-50 transition-all duration-300 rounded-2xl ${
      isScrolled ? 'top-2 border border-border/60 shadow-md shadow-black/5 dark:shadow-2xl dark:shadow-gray-500/20 dark:border-gray-600/30' : 'top-0 border-transparent'
    }`}>
      <div className="px-2 pl-3 md:px-6 py-1 md:py-3">
        <div className="flex items-center justify-between md:min-w-[600px] max-w-full">
          <div className="flex items-center space-x-4">
            <PlatformLogo showText={false} />
          </div>
          <div className="flex-1 max-w-md ml-2 md:mx-8">
            {/* Search placeholder - can be added later if needed */}
          </div>
          <div className="flex items-center space-x-3 md:space-x-3">
            {isAuthenticated ? (
              <>
                <Link href="/home">
                  <Button
                    size="sm"
                    className={`font-semibold font-display h-8 px-3 md:h-10 md:px-6 cursor-pointer ${isSearchExpanded ? "hidden md:flex" : ""}`}
                  >
                    Play Now
                  </Button>
                </Link>
                <UserMenu />
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`font-semibold font-display h-8 px-3 md:h-10 md:px-6 cursor-pointer ${isSearchExpanded ? "hidden md:flex" : ""}`}
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="sm"
                    className={`font-semibold font-display h-8 px-3 md:h-10 md:px-6 cursor-pointer ${isSearchExpanded ? "hidden md:flex" : ""}`}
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
      router.push("/")
    }
  }
  return (
    <DropdownMenu>
      {/* <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="User menu">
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
