"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SimpleLogo } from "@/components/simple-logo"
import { t } from "@/lib/i18n"

interface ForgotPasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ForgotPasswordDialog({ open, onOpenChange }: ForgotPasswordDialogProps) {
  const router = useRouter()
  const pathname = usePathname()
  
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const isForgotPasswordPage = pathname === "/forgot-password"
    if (isForgotPasswordPage !== open) {
      onOpenChange(isForgotPasswordPage)
    }
  }, [pathname, open, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
    if (newOpen) {
      router.push("/forgot-password", { scroll: false })
    } else {
      router.push("/", { scroll: false })
    }
  }

  const handleSwitchToLogin = () => {
    router.replace("/login", { scroll: false })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // TODO: Implement password reset API call
      // await resetPassword(email)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setSuccess(true)
      // Close dialog after 3 seconds on success
      setTimeout(() => {
        handleOpenChange(false)
      }, 3000)
    } catch (err) {
      setError('Failed to send reset email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md mx-auto">
        {/* Brand Logo */}
        <div className="text-center mb-6">
          <SimpleLogo className="mx-auto" />
        </div>

        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">Reset your password</h2>
            <p className="text-sm text-muted-foreground">
              Please enter your email to get started
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400">
                <AlertDescription>
                  Password reset email sent! Please check your inbox.
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="Email address" 
                className="h-12 text-base"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading || success}
              />
            </div>
            
            <Button 
              type="submit"
              className="w-full h-12 text-base font-semibold"
              disabled={isLoading || success}
            >
              {isLoading ? 'Sending...' : 'Reset password'}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <button 
                type="button" 
                onClick={handleSwitchToLogin} 
                className="cursor-pointer text-primary/80 hover:text-primary font-semibold hover:underline"
              >
                Log in &gt;
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

