"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlatformLogo } from "@/components/platform-logo"
import { useAuth } from "@/lib/auth-context"
import { LogOut } from "lucide-react"

function ConfirmEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')
  const { logout } = useAuth()
  
  const [timeRemaining, setTimeRemaining] = useState(30 * 60) // 30 minutes in seconds
  const [isResending, setIsResending] = useState(false)
  const [resendMessage, setResendMessage] = useState("")

  useEffect(() => {
    // If no email in URL, redirect to register
    // if (!email) {
    //   router.push('/register')
    //   return
    // }

    // Countdown timer
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [email, router])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const handleResendEmail = async () => {
    setIsResending(true)
    setResendMessage("")
    
    try {
      // TODO: Implement resend email API call
      // For now, just show a success message
      await new Promise(resolve => setTimeout(resolve, 1000))
      setResendMessage("Email sent! Check your inbox.")
      setTimeRemaining(30 * 60) // Reset timer
    } catch (error) {
      setResendMessage("Failed to send email. Please try again.")
    } finally {
      setIsResending(false)
    }
  }

  const getGmailLink = () => {
    if (!email) return "#"
    return `https://mail.google.com/mail/u/${email}/#search/from%3A%40support@cool-casino.com+in%3Aanywhere+newer_than%3A1d`
  }

  const isGmailEmail = email?.includes('@gmail.com')

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/")
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

//   if (!email) {
//     return null
//   }

  return (
    <div className="min-h-screen bg-background">
      {/* Simple Navigation */}
      <header className="w-full bg-nav/95 dark:bg-nav/70 backdrop-blur-xl border-b border-border/60">
        <div className="px-4 md:px-6 py-3">
          <div className="flex items-center justify-between">
            <PlatformLogo showText={false} linkToHome={false} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] p-4">
        <Card className="w-full max-w-md mx-auto shadow-lg border-0 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-8 space-y-6">
            {/* Banner Image */}
            <div className="w-full">
              <img 
                className="w-full h-auto rounded-lg" 
                alt="you have got email"
                src="https://cool-casino.s3.amazonaws.com/auth-banners/casino-auth-banner.png"
              />
            </div>

            {/* Title */}
            <h4 className="text-2xl font-bold text-center capitalize">
              verify your email
            </h4>

            {/* Email Display */}
            <div className="text-center">
              <p className="text-base text-foreground/80 mb-2">
                Click the activation link we sent to:
              </p>
              <div className="text-xl font-medium text-primary break-all px-4">
                {email}
              </div>
            </div>

            {/* Gmail Button (conditional) */}
            {isGmailEmail && (
              <a
                href={getGmailLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button 
                  className="w-full h-12 text-base font-medium !bg-[#EA4335] hover:!bg-[#EA4335]/90 text-white relative"
                  type="button"
                >
                  <img 
                    className="w-8 rounded-md bg-white absolute left-4 top-1/2 -translate-y-1/2" 
                    alt="gmail icon"
                    src="https://cool-casino.s3.amazonaws.com/frontend/gmail-53-53.svg"
                  />
                  <span className="w-full text-center">Open Gmail</span>
                </Button>
              </a>
            )}

            {/* Expiration Timer */}
            <div className={`flex items-center justify-center gap-2 text-sm ${isGmailEmail ? 'mt-4' : ''}`}>
              <p className="text-foreground/70">Link expires in:</p>
              <p className="text-base font-semibold text-primary">
                {formatTime(timeRemaining)}
              </p>
            </div>

            {/* Divider */}
            <div className="border-t border-border/40 my-6" />

            {/* Bottom Info */}
            <div className="space-y-4">
              {/* Resend Email */}
              <div className="flex items-center justify-center gap-2 text-sm">
                <p className="text-foreground/70">Still no email?</p>
                <Button 
                  variant="link"
                  className="p-0 h-auto font-semibold text-primary hover:text-primary/80"
                  onClick={handleResendEmail}
                  disabled={isResending}
                >
                  {isResending ? 'Sending...' : 'Send again'}
                </Button>
              </div>

              {/* Resend Message */}
              {resendMessage && (
                <p className="text-center text-sm text-foreground/80">
                  {resendMessage}
                </p>
              )}

              {/* Additional Info */}
              <div className="text-center text-sm text-foreground/70 space-y-2">
                <p>Refresh your inbox or check your spam folder.</p>
                <div className="space-y-1">
                  <p>Still not working?</p>
                  <p>
                    Get in touch with us{" "}
                    <a 
                      target="_blank"
                      href="https://support.cool-casino.com/hc/en-us/requests/new" 
                      rel="noreferrer"
                      className="text-primary hover:underline font-medium"
                    >
                      right here
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-foreground/70">Loading...</p>
        </div>
      </div>
    }>
      <ConfirmEmailContent />
    </Suspense>
  )
}