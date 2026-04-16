"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SimpleLogo } from "@/components/simple-logo"
import { useAuth } from "@/lib/auth-context"
import { AuthApi } from "corebridge"
import { t } from "@/lib/i18n"
import { Eye, EyeOff, Mail, ChevronRight } from "lucide-react"
import { FacebookIcon } from "@/components/fb-svg"
import { ScrollArea } from "@/components/ui/scroll-area"

// Generate unique username from email (alphanumeric only)
const generateUniqueUsername = (email: string): string => {
  const [localPart, domain] = email.split('@')
  const domainName = domain.split('.')[0] // Get domain without extension
  // Remove any non-alphanumeric characters and combine
  const cleanLocal = localPart.replace(/[^a-zA-Z0-9]/g, '')
  const cleanDomain = domainName.replace(/[^a-zA-Z0-9]/g, '')
  return `${cleanLocal}${cleanDomain}`
}

interface RegisterDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RegisterDialog({ open, onOpenChange }: RegisterDialogProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { register } = useAuth()
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    referredBy: ''
  })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    const isRegisterPage = pathname === "/register"
    if (isRegisterPage !== open) {
      onOpenChange(isRegisterPage)
    }
  }, [pathname, open, onOpenChange])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
    if (newOpen) {
      router.push("/register", { scroll: false })
    } else {
      router.push("/", { scroll: false })
    }
  }

  const handleSwitchToLogin = () => {
    router.replace("/login", { scroll: false })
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

    // Validation
    if (!acceptedTerms) {
      setError('You must accept the terms and conditions to continue')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long')
      return
    }

    const hasNumber = /\d/.test(formData.password)
    const hasUpperCase = /[A-Z]/.test(formData.password)
    
    if (!hasNumber || !hasUpperCase) {
      setError('Password must contain at least one number and one uppercase letter')
      return
    }

    setIsLoading(true)

    try {
      await register({
        email: formData.email,
        password: formData.password,
        username: generateUniqueUsername(formData.email), // Generate unique username
        firstName: formData.firstName,
        lastName: formData.lastName,
      })
      // Close dialog and redirect to home on successful registration
      handleOpenChange(false)
      setTimeout(() => {
        router.push("/home")
      }, 100)
    } catch (err) {
      // Show specific error message for debugging
      console.error('Registration error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md mx-auto max-h-[90vh] flex flex-col border border-border/50 dark:border-border z-[110]">
        {/* Brand Logo */}
        <div className="text-center mb-4 md:mb-6">
          <SimpleLogo className="mx-auto" />
        </div>

        <div className="flex-1 -mx-4">
          <ScrollArea className="h-[70vh] lg:h-full" showScrollbar={false}>
            <div className="px-6 md:px-4 space-y-6">
              {!showEmailForm ? (
                <div className="space-y-6">
                  {/* Header with Banner */}
                  <div className="space-y-4 text-center">
                    <h6 className="text-lg md:text-xl font-display tracking-tight font-bold">
                      Get your <span className="font-bold">free coins</span><br />
                      and <span className="font-bold">start winning</span> now
                    </h6>
                    <img 
                      src="https://cool-casino.s3.amazonaws.com/auth-banners/casino-auth-banner.png" 
                      alt="sign up" 
                      className="w-full max-w-sm mx-auto"
                    />
                  </div>

                  {/* Social Sign Up Buttons */}
                  <div className="space-y-3">
                    <Button 
                      type="button"
                      variant="default"
                      className="w-full h-10 md:h-12 text-sm md:text-base font-medium !bg-[#3b5998] hover:!bg-[#3b5998]/90 text-white relative [&]:!bg-none [&]:!bg-[#3b5998]"
                      disabled={isLoading}
                      onClick={() => window.location.href = AuthApi.getFacebookAuthUrl()}
                    >
                      <FacebookIcon className="!w-[24px] !h-[24px] md:!w-[32px] md:!h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                      <span className="w-full text-center">Sign up with Facebook</span>
                    </Button>

                    <Button 
                      type="button"
                      variant="default"
                      className="w-full h-10 md:h-12 text-sm md:text-base font-medium relative"
                      disabled={isLoading}
                      onClick={() => setShowEmailForm(true)}
                    >
                      <Mail className="!w-[24px] !h-[24px] md:!w-[32px] md:!h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                      <span className="w-full text-center">Sign up with Email</span>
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
                      <span className="w-full text-center">Sign up with Google</span>
                    </Button>
                  </div>

                  {/* Footer Link */}
                  <div className="text-center text-sm text-foreground/90">
                    Already got an account?{" "}
                    <button type="button" onClick={handleSwitchToLogin} className="text-primary/80 hover:text-primary font-semibold hover:underline cursor-pointer">
                      Log in &gt;
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive-foreground">
                      <AlertDescription className="text-destructive-foreground">{error}</AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium text-foreground">
                    First name
                  </Label>
                  <Input 
                    id="firstName" 
                    name="firstName"
                    placeholder="Enter your first name" 
                    className="h-10 md:h-11 text-sm md:text-base py-2.5"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                      <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium text-foreground">
                    Last name
                  </Label>
                  <Input 
                    id="lastName" 
                    name="lastName"
                    placeholder="Enter your last name" 
                    className="h-10 md:h-11 text-sm md:text-base py-2.5"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-foreground">
                  Email address
                </Label>
                <Input 
                  id="email" 
                  name="email"
                  type="email" 
                  placeholder="Enter your email address" 
                  className="h-11 text-base py-2.5"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    name="password"
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Enter your password" 
                    className="h-10 md:h-11 text-sm md:text-base py-2.5 pr-10"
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
                {formData.password.length === 0 ? (
                  <p className="text-xs text-foreground/80">
                    8-20 characters. At least one number & one uppercase letter.
                  </p>
                ) : formData.password.length < 8 ? (
                  <p className="text-xs text-red-500">
                    Min 8 symbols
                  </p>
                ) : !/[A-Z]/.test(formData.password) ? (
                  <p className="text-xs text-red-500">
                    Should contain at least one uppercase letter
                  </p>
                ) : !/\d/.test(formData.password) ? (
                  <p className="text-xs text-red-500">
                    Should contain at least one digit
                  </p>
                ) : null}
              </div>

              {/* Referred By Accordion */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="referral" className="border-none">
                  <AccordionTrigger className="group text-sm text-foreground/80 hover:no-underline py-2 px-0 [&>svg]:hidden">
                    <div className="flex items-center gap-1">
                      <ChevronRight className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-90" />
                      <span>Referred by (optional)</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-2 pt-1">
                          <div className="space-y-2">
                      <Label htmlFor="referredBy" className="text-sm font-medium text-foreground">
                        Referrer code
                      </Label>
                      <Input 
                        id="referredBy" 
                        name="referredBy"
                        placeholder="Enter referrer code" 
                        className="h-10 md:h-11 text-sm md:text-base"
                        value={formData.referredBy}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Terms and Conditions Checkbox */}
              <div className="flex items-start gap-2">
                <Checkbox 
                  id="terms"
                  checked={acceptedTerms}
                  onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
                  disabled={isLoading}
                  className="mt-1"
                />
                <label htmlFor="terms" className="text-sm text-foreground/80 leading-tight cursor-pointer">
                  I confirm I am at least 21 years old and not a resident of the{" "}
                  <a href="#" className="text-primary/80 hover:underline">Restricted Territories</a>.<br />
                  By creating an account or using the services provided on Cool Casino.com, I agree to and accept the{" "}
                  <a href="/terms-of-use" className="text-primary/80 hover:underline">Terms of Use</a>{" "}
                  and Cool Casino Policies, including the{" "}
                  <a href="/privacy" className="text-primary/80 hover:underline">Privacy Policy</a>.
                </label>
              </div>
            </div>
            
            <Button 
              type="submit"
              className="w-full h-10 md:h-12 text-sm md:text-base font-semibold"
              disabled={isLoading || !acceptedTerms}
            >
              {isLoading ? 'Creating Account...' : 'Join now for free coins'}
            </Button>

            <div className="text-center text-sm text-foreground/90">
              Already got an account?{" "}
              <button type="button" onClick={handleSwitchToLogin} className="text-primary/80 hover:text-primary font-semibold hover:underline cursor-pointer">
                Log in &gt;
              </button>
            </div>
          </form>
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
