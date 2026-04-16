"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SimpleLogo } from "@/components/simple-logo"
import { Eye, EyeOff } from "lucide-react"

export default function ForgotPasswordClient() {
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [step, setStep] = useState<'email' | 'password'>('email')

  const validatePassword = () => {
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long')
      return false
    }
    
    const hasNumber = /\d/.test(newPassword)
    const hasUpperCase = /[A-Z]/.test(newPassword)
    
    if (!hasNumber || !hasUpperCase) {
      setError('Password must contain at least one number and one uppercase letter')
      return false
    }
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    
    return true
  }

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // TODO: Implement password reset API call
      // await resetPassword(email)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setStep('password')
    } catch (err) {
      setError('Failed to send reset email. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!validatePassword()) {
      return
    }
    
    setIsLoading(true)

    try {
      // TODO: Implement new password API call
      // await setNewPassword(email, newPassword)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setSuccess(true)
    } catch (err) {
      setError('Failed to update password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Forgot Password Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
        <div className="w-full max-w-xl space-y-2">
          {/* Brand Logo */}
          <div className="text-center">
            <SimpleLogo className="mx-auto mb-6" />
          </div>

          {/* Forgot Password Card */}
          <Card className="shadow-sm pb-0 border-0 bg-card/80 backdrop-blur-sm shadow-none">
            <CardContent className="space-y-6 px-8 py-8">
              {/* Header */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">
                  {step === 'email' ? 'Reset your password' : 'Set new password'}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {step === 'email' 
                    ? 'Please enter your email to get started'
                    : 'Enter your new password below'
                  }
                </p>
              </div>

              {/* Email Step */}
              {step === 'email' && (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                      <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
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
                      disabled={isLoading}
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full h-12 text-base font-semibold"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Sending...' : 'Reset password'}
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    Remember your password?{" "}
                    <a href="/login" className="text-primary/80 hover:text-primary font-semibold hover:underline">
                      Log in &gt;
                    </a>
                  </div>
                </form>
              )}

              {/* Password Step */}
              {step === 'password' && (
                <form onSubmit={handlePasswordSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                      <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
                    </Alert>
                  )}

                  {success && (
                    <Alert className="bg-green-500/10 border-green-500/20 text-green-700 dark:text-green-400">
                      <AlertDescription>
                        Password updated successfully! You can now log in with your new password.
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {/* New Password */}
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-sm font-medium">New password</Label>
                    <div className="relative">
                      <Input 
                        id="newPassword" 
                        type={showNewPassword ? 'text' : 'password'} 
                        placeholder="New password" 
                        className="h-12 text-base pr-10"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        disabled={isLoading || success}
                      />
                      <button
                        type="button"
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowNewPassword((v) => !v)}
                        className="absolute inset-y-0 right-2 flex items-center text-foreground/90 hover:text-foreground"
                        tabIndex={-1}
                      >
                        {showNewPassword ? <EyeOff className="h-5 w-5 mr-2" /> : <Eye className="h-5 w-5 mr-2" />}
                      </button>
                    </div>
                    {newPassword.length === 0 ? (
                      <p className="text-xs text-foreground/80">
                        8-20 characters. At least one number & one uppercase letter.
                      </p>
                    ) : newPassword.length < 8 ? (
                      <p className="text-xs text-red-500">
                        Min 8 symbols
                      </p>
                    ) : !/[A-Z]/.test(newPassword) ? (
                      <p className="text-xs text-red-500">
                        Should contain at least one uppercase letter
                      </p>
                    ) : !/\d/.test(newPassword) ? (
                      <p className="text-xs text-red-500">
                        Should contain at least one digit
                      </p>
                    ) : null}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm new password</Label>
                    <div className="relative">
                      <Input 
                        id="confirmPassword" 
                        type={showConfirmPassword ? 'text' : 'password'} 
                        placeholder="Confirm new password" 
                        className="h-12 text-base pr-10"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={isLoading || success}
                      />
                      <button
                        type="button"
                        aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        className="absolute inset-y-0 right-2 flex items-center text-foreground/90 hover:text-foreground"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5 mr-2" /> : <Eye className="h-5 w-5 mr-2" />}
                      </button>
                    </div>
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="text-xs text-red-500">Passwords do not match</p>
                    )}
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full h-12 text-base font-semibold"
                    disabled={isLoading || success || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 8 || !/\d/.test(newPassword) || !/[A-Z]/.test(newPassword)}
                  >
                    {isLoading ? 'Updating...' : 'Save new password'}
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    Remember your password?{" "}
                    <a href="/login" className="text-primary/80 hover:text-primary font-semibold hover:underline">
                      Log in &gt;
                    </a>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Terms Notice */}
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>By using our services, you agree to our{" "}
              <a href="/terms-of-use" className="text-primary hover:text-primary/80 hover:underline">Terms of Service</a>{" "}
              and{" "}
              <a href="/privacy" className="text-primary hover:text-primary/80 hover:underline">Privacy Policy</a>
            </p>
            <p>Must be 18+ to play. Play responsibly.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

