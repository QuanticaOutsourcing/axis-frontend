"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

interface LoginRequiredScreenProps {
  title?: string
  description?: string
}

export function LoginRequiredScreen({ 
  title = "Please Login or Register!", 
  description = "You are currently logged out! To view your games - please login or sign up to Cool Casino.com!" 
}: LoginRequiredScreenProps) {
  return (
    <div className="min-h-[80dvh] bg-background flex items-center justify-center px-4">
      <div className="max-w-sm w-full text-center space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground leading-normal">
            {description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 max-w-xs mx-auto">
          <Link href="/register" className="block">
            <Button 
              size="lg" 
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold text-lg py-6 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              Register
            </Button>
          </Link>
          
          <Link href="/login" className="block">
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full border-2 border-purple-600 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 font-bold text-lg py-6 rounded-xl transition-all duration-200"
            >
              Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
