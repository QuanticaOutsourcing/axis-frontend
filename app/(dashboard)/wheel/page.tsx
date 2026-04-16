"use client"

import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { WheelPageClient } from "./WheelPageClient"

export default function WheelPage() {
  const { isAuthenticated, isLoading } = useAuth()

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To spin the wheel and win rewards - please login or sign up to Cool Casino.com!"
      />
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <WheelPageClient />
    </div>
  )
}
