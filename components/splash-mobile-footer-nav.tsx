"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { LogIn, UserPlus, Play } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export function SplashMobileFooterNav() {
  const [isVisible, setIsVisible] = useState(false)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      // Show footer nav after scrolling 200px
      const scrollPosition = window.scrollY
      setIsVisible(scrollPosition > 600)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav className={`fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 md:hidden transition-transform duration-300 ease-out ${
      isVisible ? "translate-y-0" : "translate-y-full"
    }`}>
      <div className="flex items-center justify-center px-4 py-3 gap-3">
        {isAuthenticated ? (
          <Link href="/home" className="flex-1">
            <Button
              className="w-full h-12 flex items-center justify-center gap-2 font-semibold bg-primary hover:bg-primary/90"
            >
              <Play className="h-4 w-4" />
              Play Now
            </Button>
          </Link>
        ) : (
          <>
            <Link href="/login" className="flex-1">
              <Button
                variant="outline"
                className="w-full h-12 flex items-center gap-2 font-semibold"
              >
                <LogIn className="h-4 w-4" />
                Login
              </Button>
            </Link>
            <Link href="/register" className="flex-1">
              <Button
                className="w-full h-12 flex items-center gap-2 font-semibold bg-primary hover:bg-primary/90"
              >
                <UserPlus className="h-4 w-4" />
                Register
              </Button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
