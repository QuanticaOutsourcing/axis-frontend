"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/lib/auth-context"
import { ProfileApi, APIClient } from "corebridge"
import { ScrollArea } from "@/components/ui/scroll-area"

interface VerifyAccountDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function VerifyAccountDialog({ open, onOpenChange }: VerifyAccountDialogProps) {
  const router = useRouter()
  const { user, refreshUser } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    dobMonth: '',
    dobDay: '',
    dobYear: '',
    addressLine1: '',
    addressLine2: '',
    country: 'US',
    city: '',
    state: '',
    zip: ''
  })

  // Fetch and populate verification details when dialog opens
  useEffect(() => {
    const fetchVerificationDetails = async () => {
      if (!open || !user) return

      try {
        const data = await ProfileApi.getMyVerification()
        
        // If user has verification details, populate the form
        if (data.details) {
          setFormData({
            firstName: (data.details as any).firstName || user.firstName || '',
            lastName: (data.details as any).lastName || user.lastName || '',
            email: (data.details as any).email || user.email || '',
            dobMonth: (data.details as any).dobMonth ? String((data.details as any).dobMonth) : '',
            dobDay: (data.details as any).dobDay ? String((data.details as any).dobDay) : '',
            dobYear: (data.details as any).dobYear ? String((data.details as any).dobYear) : '',
            addressLine1: (data.details as any).addressLine1 || '',
            addressLine2: (data.details as any).addressLine2 || '',
            country: (data.details as any).country || 'US',
            city: data.details.city || '',
            state: data.details.state || '',
            zip: (data.details as any).zip || ''
          })
        } else {
          // No verification details yet, just populate basic user info
          setFormData(prev => ({
            ...prev,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || ''
          }))
        }
      } catch (error) {
        console.error('Failed to fetch verification details:', error)
        // Fallback to basic user info
        setFormData(prev => ({
          ...prev,
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || ''
        }))
      }
    }

    fetchVerificationDetails()
  }, [open, user])

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
    if (!newOpen) {
      setError('')
      setSuccess(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Verify we have authentication
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
      if (!token) {
        throw new Error('You must be logged in to verify your account')
      }

      const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/api'
      const response = await fetch(`${API_BASE_URL}/user/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          dobMonth: parseInt(formData.dobMonth),
          dobDay: parseInt(formData.dobDay),
          dobYear: parseInt(formData.dobYear),
          addressLine1: formData.addressLine1,
          addressLine2: formData.addressLine2,
          country: formData.country,
          city: formData.city,
          state: formData.state,
          zip: formData.zip
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit verification')
      }

      setSuccess(true)
      
      // Refresh user data to check verification status
      await refreshUser()
      
      // Check if user needs KYC verification
      // User should only go to KYC if they submitted details but are not yet verified
      setTimeout(async () => {
        try {
          // Fetch latest user status
          const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
          if (token) {
            const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/api'
            const response = await fetch(`${API_BASE_URL}/user/profile`, {
              headers: { 'Authorization': `Bearer ${token}` }
            })
            if (response.ok) {
              const profileData = await response.json()
              
              if (profileData.user?.isVerified) {
                // Already verified, just close
                onOpenChange(false)
              } else {
                // Not verified yet, go to KYC
                router.push('/account-verification')
              }
              return
            }
          }
        } catch (error) {
          console.error('Failed to check verification status:', error)
        }
        
        // Fallback: if not verified, go to KYC
        if (!user?.isVerified) {
          router.push('/account-verification')
        } else {
          onOpenChange(false)
        }
      }, 1000)
    } catch (err: any) {
      setError(err.message || 'Failed to submit verification. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[100vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Protect your account</DialogTitle>
          <DialogDescription>
            Let us help you redeem your winnings faster - please ensure your details are correct.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 -mx-4">
            <ScrollArea className="h-[60vh]">
              <div className="px-4">
            <form 
              id="verify-form" 
              onSubmit={handleSubmit} 
              className="space-y-4"
            >
            {error && (
              <Alert variant="destructive" className="bg-destructive/10">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="bg-green-500/10 border-green-500/20">
                <AlertDescription className="text-green-600 dark:text-green-400">
                  {user?.isVerified 
                    ? 'Personal details saved successfully!' 
                    : 'Personal details saved! Redirecting to KYC verification...'}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="firstName">First name</Label>
                <Input 
                  id="firstName" 
                  placeholder="First name" 
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lastName">Last name</Label>
                <Input 
                  id="lastName" 
                  placeholder="Last name" 
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="email@example.com" 
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="dobMonth">Month</Label>
                <Select 
                  required
                  value={formData.dobMonth}
                  onValueChange={(value) => setFormData({...formData, dobMonth: value})}
                  disabled={isLoading}
                >
                  <SelectTrigger id="dobMonth"><SelectValue placeholder="Month" /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={`${i + 1}`}>{i + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="dobDay">Day</Label>
                <Input 
                  id="dobDay" 
                  type="number" 
                  placeholder="Day" 
                  min="1" 
                  max="31"
                  required
                  value={formData.dobDay}
                  onChange={(e) => setFormData({...formData, dobDay: e.target.value})}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="dobYear">Year</Label>
                <Input 
                  id="dobYear" 
                  type="number" 
                  placeholder="Year" 
                  min="1900"
                  max={new Date().getFullYear() - 18}
                  required
                  value={formData.dobYear}
                  onChange={(e) => setFormData({...formData, dobYear: e.target.value})}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="addr1">Address line 1</Label>
              <Input 
                id="addr1" 
                placeholder="Address line 1" 
                required
                value={formData.addressLine1}
                onChange={(e) => setFormData({...formData, addressLine1: e.target.value})}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="addr2">Address line 2 (optional)</Label>
              <Input 
                id="addr2" 
                placeholder="Address line 2 (optional)" 
                value={formData.addressLine2}
                onChange={(e) => setFormData({...formData, addressLine2: e.target.value})}
                disabled={isLoading}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Country</Label>
                <Select 
                  value={formData.country}
                  onValueChange={(value) => setFormData({...formData, country: value})}
                  disabled={isLoading}
                >
                  <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">United States</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="city">City</Label>
                <Input 
                  id="city" 
                  placeholder="City" 
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>State</Label>
                <Select 
                  required
                  value={formData.state}
                  onValueChange={(value) => setFormData({...formData, state: value})}
                  disabled={isLoading}
                >
                  <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                  <SelectContent>
                    {/* Minimal list for placeholder */}
                    <SelectItem value="CA">California</SelectItem>
                    <SelectItem value="NY">New York</SelectItem>
                    <SelectItem value="TX">Texas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="zip">ZIP</Label>
                <Input 
                  id="zip" 
                  placeholder="ZIP" 
                  required
                  value={formData.zip}
                  onChange={(e) => setFormData({...formData, zip: e.target.value})}
                  disabled={isLoading}
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Please confirm your details. These details should match your official ID document.
            </p>
            </form>
              </div>
            </ScrollArea>
          </div>

          <DialogFooter className="pt-4 border-t border-border/50 bg-background">
            <Button type="submit" form="verify-form" className="w-full" disabled={isLoading || success}>
              {isLoading ? 'Saving...' : success ? 'Saved!' : user?.isVerified ? 'Save' : 'Save & Continue'}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}

