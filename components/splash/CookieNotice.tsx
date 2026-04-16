"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { X, Settings, Shield } from "lucide-react"
import Link from "next/link"

export function CookieNotice() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Check if user has already made a choice
    const cookieChoice = localStorage.getItem('cookie-consent')
    if (!cookieChoice) {
      // Show after 3 seconds
      const timer = setTimeout(() => {
        setIsVisible(true)
      }, 3000)
      
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAcceptAll = () => {
    localStorage.setItem('cookie-consent', 'accepted')
    setIsVisible(false)
  }

  const handleRejectNonEssential = () => {
    localStorage.setItem('cookie-consent', 'rejected')
    setIsVisible(false)
  }

  const handleCustomize = () => {
    // You can implement a more detailed cookie settings modal here
    localStorage.setItem('cookie-consent', 'customized')
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[100] w-auto max-w-[95vw]"
      >
        <div className="bg-card/80 dark:bg-muted/80 dark:border-foreground/3 border border-border rounded-2xl shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col lg:flex-row items-start lg:items-center p-6 gap-8">
            {/* Left Section - Content */}
            <div className="w-auto lg:max-w-sm">
              <div className="flex items-center space-x-1.5 mb-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg tracking-tight font-display font-semibold text-foreground">
                  Cookie Preferences
                </h3>
              </div>
              
              <p className="text-sm text-muted-foreground leading-relaxed">
                We use cookies to enhance your experience, analyze traffic, and personalize content. 
                You can{' '}
                <Link href="/cookie-policy" className="text-primary hover:text-primary/80 underline">
                  customize your preferences
                </Link>{' '}
                or learn more in our{' '}
                <Link href="/cookie-policy" className="text-primary hover:text-primary/80 underline">
                  Cookie Policy
                </Link>
                .
              </p>
            </div>

            {/* Right Section - Actions */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              
              <Button
                onClick={handleAcceptAll}
                className="bg-primary-gradient hover:opacity-90 text-primary-foreground dark:text-foreground font-display font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-primary/25 transition-all duration-300 text-sm w-full"
              >
                Accept All
              </Button>
              
              <Button
                onClick={handleRejectNonEssential}
                variant="outline"
                className="border-2 dark:border-foreground/10 border-border hover:bg-muted font-display font-semibold py-3 px-4 rounded-lg transition-all duration-300 text-sm w-full"
              >
                Reject Non-Essential
              </Button>
              
              <Button
                onClick={handleCustomize}
                variant="outline"
                className="border-2 dark:border-foreground/10 border-primary/30 hover:bg-primary/5 text-primary font-display font-semibold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 text-sm w-full"
              >
                <Settings className="w-3 h-3" />
                <span>Customize Preferences</span>
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
