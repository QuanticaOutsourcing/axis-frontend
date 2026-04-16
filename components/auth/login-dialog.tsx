"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { SimpleLogo } from "@/components/simple-logo"
import { useAuth } from "@/lib/auth-context"
import { AuthApi } from "corebridge"
import { Eye, EyeOff } from "lucide-react"
import { FacebookIcon } from "@/components/fb-svg"
import { AppleIcon } from "@/components/apple-svg"
import { ScrollArea } from "@/components/ui/scroll-area"

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  redirectTo?: string
}

export function LoginDialog({ open, onOpenChange, redirectTo }: LoginDialogProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { login } = useAuth()
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    const isLoginPage = pathname === "/login"
    if (isLoginPage !== open) {
      onOpenChange(isLoginPage)
    }
  }, [pathname, open, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
    if (newOpen) {
      router.push("/login", { scroll: false })
    } else {
      router.push("/", { scroll: false })
    }
  }

  const handleSwitchToRegister = () => {
    router.replace("/register", { scroll: false })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      await login(formData.email, formData.password)
      handleOpenChange(false)
      setTimeout(() => {
        // Use redirectTo prop if provided, otherwise default to /home
        const redirectPath = redirectTo || "/home"
        router.push(redirectPath)
      }, 120)
    } catch (err) {
      console.error('Login error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Invalid email or password'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md mx-auto max-h-[90vh] flex flex-col border border-border/50 dark:border-border">
        <div className="text-center mb-4 md:mb-6">
          <SimpleLogo className="mx-auto !h-4" />
        </div>

        <div className="flex-1 -mx-4">
          <ScrollArea className="h-[70vh] lg:h-full" showScrollbar={false}>
            <div className="px-6 md:px-4 space-y-6">
              <div className="space-y-3">
                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-10 md:h-12 text-sm md:text-base font-medium !bg-[#3b5998] hover:!bg-[#3b5998]/90 text-white relative [&]:!bg-none [&]:!bg-[#3b5998]"
                  disabled={isLoading}
                  onClick={() => window.location.href = AuthApi.getFacebookAuthUrl()}
                >
                  <FacebookIcon className="!w-[24px] !h-[24px] md:!w-[32px] md:!h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                  <span className="w-full text-center">Login with Facebook</span>
                </Button>

                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-10 md:h-12 text-sm md:text-base font-medium !bg-[#4285F4] hover:!bg-[#4285F4]/90 text-white relative [&]:!bg-none [&]:!bg-[#4285F4]"
                  disabled={isLoading}
                  onClick={() => window.location.href = AuthApi.getGoogleAuthUrl()}
                >
                  <img 
                    src="https://cool-casino.s3.amazonaws.com/frontend/google-2-2.svg" 
                    alt="Google logo" 
                    className="!w-[24px] !h-[24px] md:!w-[32px] md:!h-[32px] bg-white p-1.5 rounded-full absolute left-4 top-1/2 -translate-y-1/2 object-contain"
                  />
                  <span className="w-full text-center">Login with Google</span>
                </Button>

                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-10 md:h-12 text-sm md:text-base font-medium !bg-black hover:!bg-gray-900 text-white relative [&]:!bg-none [&]:!bg-black"
                  disabled={isLoading}
                >
                  <AppleIcon className="!w-[24px] !h-[24px] md:!w-[32px] md:!h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                  <span className="w-full text-center">Login with Apple</span>
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/50" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">OR</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                    <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
                    <Input 
                      id="email" 
                      name="email"
                      type="email" 
                      placeholder="Email address" 
                      className="h-10 md:h-11 text-sm md:text-base"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                    <div className="relative">
                      <Input 
                        id="password" 
                        name="password"
                        type={showPassword ? 'text' : 'password'} 
                        placeholder="Password" 
                        className="h-10 md:h-11 text-sm md:text-base pr-10"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute inset-y-0 right-2 flex items-center text-foreground/90 hover:text-foreground"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4 md:h-5 md:w-5 mr-2" /> : <Eye className="h-4 w-4 md:h-5 md:w-5 mr-2" />}
                      </button>
                    </div>
                  </div>
                </div>
                
                <Button 
                  type="submit"
                  className="w-full h-10 md:h-12 text-sm md:text-base font-semibold"
                  disabled={isLoading}
                >
                  {isLoading ? 'Logging in...' : 'Login now'}
                </Button>

                <div className="text-center">
                  <button 
                    type="button"
                    onClick={() => router.replace("/forgot-password", { scroll: false })}
                    className="text-sm text-primary/80 hover:text-primary hover:underline"
                  >
                    Forgot your password?
                  </button>
                </div>

                <div className="text-center text-sm text-foreground/90">
                  Don't have an account?{" "}
                  <button type="button" onClick={handleSwitchToRegister} className="text-primary/80 hover:text-primary font-semibold hover:underline cursor-pointer">
                    Sign up &gt;
                  </button>
                </div>
              </form>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
