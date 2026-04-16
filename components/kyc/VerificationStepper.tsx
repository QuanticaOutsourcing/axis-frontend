"use client"

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/auth-context'
import { ProfileApi, APIClient } from 'corebridge'
import { useOtp } from '@/hooks/useOtp'
import { SumsubVerification } from '@/components/kyc/SumsubVerification'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  CheckCircle2, 
  Loader2, 
  User, 
  Phone, 
  ShieldCheck,
  ArrowLeft,
  ArrowRight
} from 'lucide-react'

// US States list
const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
]

interface VerificationData {
  given_name: string
  family_name: string
  phone: string
  address: string
  city: string
  state: string
  postal_code: string
  date_of_birth: string
  sex: 'Male' | 'Female' | 'Non-Binary'
}

interface VerificationStepperProps {
  onComplete?: () => void
  onError?: (error: string) => void
  initialStep?: number
}

export function VerificationStepper({
  onComplete,
  onError,
  initialStep,
}: VerificationStepperProps) {
  const { user, refreshUser } = useAuth()
  
  // Step management
  const [currentStep, setCurrentStep] = useState(initialStep ?? 0)
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Profile data
  const [profileData, setProfileData] = useState<VerificationData>({
    given_name: '',
    family_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    date_of_birth: '',
    sex: 'Male',
  })

  // OTP state
  const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', ''])
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])
  const otpSentRef = useRef(false) // Track if OTP was already auto-sent
  
  const {
    isSending: isOtpSending,
    isVerifying: isOtpVerifying,
    isVerified: isOtpVerified,
    canResend: canResendOtp,
    resendTimer,
    error: otpError,
    sendOtp,
    verifyOtp,
    resetError: resetOtpError,
  } = useOtp({
    onVerified: () => {
      console.log('[VerificationStepper] OTP verified, moving to KYC step')
      setCurrentStep(2)
    },
    onError: (err) => {
      console.error('[VerificationStepper] OTP error:', err)
    },
  })

  // Verification status
  const [verificationStatus, setVerificationStatus] = useState({
    kyc: false,
    phone_verified: false,
    soft_kyc_verified: false,
  })

  // Load user data and check verification status
  useEffect(() => {
    const loadData = async () => {
      if (!user) return

      setIsLoading(true)
      try {
        // Load user profile data
        setProfileData({
          given_name: user.firstName || '',
          family_name: user.lastName || '',
          phone: user.phone || '',
          address: user.address || '',
          city: user.city || '',
          state: user.state || '',
          postal_code: user.postalCode || '',
          date_of_birth: user.dateOfBirth || '',
          sex: (user.sex as 'Male' | 'Female' | 'Non-Binary') || 'Male',
        })

        // Check verification status
        const status = await ProfileApi.getMyVerification()
        console.log('[VerificationStepper] Verification status:', status)

        setVerificationStatus({
          kyc: status.kyc || false,
          phone_verified: status.phone_verified || false,
          soft_kyc_verified: status.soft_kyc_verified || false,
        })

        // Determine initial step based on status
        if (initialStep === undefined) {
          const isProfileComplete = checkProfileComplete({
            given_name: user.firstName || '',
            family_name: user.lastName || '',
            phone: user.phone || '',
            address: user.address || '',
            city: user.city || '',
            state: user.state || '',
            postal_code: user.postalCode || '',
          })

          if (!isProfileComplete) {
            setCurrentStep(0)
          } else if (!status.phone_verified) {
            setCurrentStep(1)
          } else if (!status.kyc) {
            setCurrentStep(2)
          } else {
            // All verified
            onComplete?.()
          }
        }
      } catch (err: any) {
        console.error('[VerificationStepper] Error loading data:', err)
        setError(err.message || 'Failed to load verification data')
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [user, initialStep, onComplete])

  // Auto-send OTP only ONCE when first reaching step 1
  useEffect(() => {
    if (currentStep === 1 && !otpSentRef.current && !isOtpVerified && profileData.phone) {
      console.log('[VerificationStepper] Auto-sending OTP (first time only)')
      otpSentRef.current = true
      sendOtp(profileData.phone)
    }
  }, [currentStep, isOtpVerified, profileData.phone, sendOtp])
  
  // Reset OTP sent flag when going back to step 0
  useEffect(() => {
    if (currentStep === 0) {
      otpSentRef.current = false
    }
  }, [currentStep])

  // Check if profile is complete
  const checkProfileComplete = (data: Partial<VerificationData>) => {
    return !!(
      data.given_name &&
      data.family_name &&
      data.phone &&
      data.address &&
      data.city &&
      data.state &&
      data.postal_code
    )
  }

  // Handle profile update
  const handleProfileUpdate = async () => {
    setIsProcessing(true)
    setError(null)

    try {
      console.log('[VerificationStepper] Updating profile:', profileData)

      await ProfileApi.updateMyProfile({
        given_name: profileData.given_name,
        family_name: profileData.family_name,
        phone: profileData.phone,
        address: profileData.address,
        city: profileData.city,
        postal_code: profileData.postal_code,
        state: profileData.state,
        sex: profileData.sex,
      })

      await refreshUser()
      
      // Move to OTP step
      setCurrentStep(1)
    } catch (err: any) {
      console.error('[VerificationStepper] Profile update error:', err)
      setError(err.message || 'Failed to update profile')
      onError?.(err.message || 'Failed to update profile')
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle OTP input change
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return // Only digits

    const newInputs = [...otpInputs]
    newInputs[index] = value.substring(0, 1)
    setOtpInputs(newInputs)

    // Auto-focus next input
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  // Handle OTP paste
  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').substring(0, 6)

    if (digits) {
      const newInputs = [...otpInputs]
      for (let i = 0; i < Math.min(digits.length, 6); i++) {
        newInputs[i] = digits[i]
      }
      setOtpInputs(newInputs)

      // Focus last filled input or next empty
      const lastIndex = Math.min(digits.length - 1, 5)
      otpInputRefs.current[lastIndex]?.focus()
    }
  }

  // Handle OTP keydown for backspace
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  // Handle OTP verification
  const handleOtpVerify = async () => {
    const code = otpInputs.join('')
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit code')
      return
    }
    await verifyOtp(profileData.phone, code)
  }

  // Handle KYC completion
  const handleKycComplete = useCallback(async () => {
    console.log('[VerificationStepper] KYC completed!')
    await refreshUser()
    onComplete?.()
  }, [refreshUser, onComplete])

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading verification...</span>
      </div>
    )
  }

  // Steps configuration
  const steps = [
    { id: 0, label: 'Account', icon: User },
    { id: 1, label: 'OTP', icon: Phone },
    { id: 2, label: 'KYC', icon: ShieldCheck },
  ]

  return (
    <div className="space-y-6">
      {/* Stepper Header */}
      <div className="flex items-center justify-center">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  currentStep > step.id
                    ? 'bg-green-500 text-white'
                    : currentStep === step.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {currentStep > step.id ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <step.icon className="h-5 w-5" />
                )}
              </div>
              <span className={`ml-2 text-sm font-medium ${
                currentStep >= step.id ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-3 transition-colors ${
                  currentStep > step.id ? 'bg-green-500' : 'bg-muted'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error Alert */}
      {(error || otpError) && (
        <Alert variant="destructive" className="bg-destructive/10">
          <AlertDescription>{error || otpError}</AlertDescription>
        </Alert>
      )}

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {/* STEP 0: Profile Form */}
        {currentStep === 0 && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold">Complete Your Profile</h3>
              <p className="text-sm text-muted-foreground">
                Please fill in your personal details to continue
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="given_name">First Name *</Label>
                <Input
                  id="given_name"
                  value={profileData.given_name}
                  onChange={(e) => setProfileData({ ...profileData, given_name: e.target.value })}
                  placeholder="John"
                  disabled={isProcessing}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="family_name">Last Name *</Label>
                <Input
                  id="family_name"
                  value={profileData.family_name}
                  onChange={(e) => setProfileData({ ...profileData, family_name: e.target.value })}
                  placeholder="Doe"
                  disabled={isProcessing}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={profileData.phone}
                onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                placeholder="+1234567890"
                disabled={isProcessing}
              />
              <p className="text-xs text-muted-foreground">Format: +1234567890 (E.164)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Input
                id="address"
                value={profileData.address}
                onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                placeholder="123 Main Street"
                disabled={isProcessing}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={profileData.city}
                  onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                  placeholder="New York"
                  disabled={isProcessing}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Select
                  value={profileData.state}
                  onValueChange={(value) => setProfileData({ ...profileData, state: value })}
                  disabled={isProcessing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {US_STATES.map((state) => (
                      <SelectItem key={state.value} value={state.value}>
                        {state.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="postal_code">ZIP Code *</Label>
                <Input
                  id="postal_code"
                  value={profileData.postal_code}
                  onChange={(e) => setProfileData({ ...profileData, postal_code: e.target.value })}
                  placeholder="10001"
                  disabled={isProcessing}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sex">Gender</Label>
                <Select
                  value={profileData.sex}
                  onValueChange={(value) => setProfileData({ ...profileData, sex: value as 'Male' | 'Female' | 'Non-Binary' })}
                  disabled={isProcessing}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Non-Binary">Non-Binary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={handleProfileUpdate}
              disabled={isProcessing || !checkProfileComplete(profileData)}
              className="w-full mt-4"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </motion.div>
        )}

        {/* STEP 1: OTP Verification */}
        {currentStep === 1 && (
          <motion.div
            key="otp"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center">
              <h3 className="text-lg font-semibold">Verify Your Phone</h3>
              <p className="text-sm text-muted-foreground mt-1">
                We sent a verification code to{' '}
                <span className="font-medium text-foreground">{profileData.phone}</span>
              </p>
            </div>

            {/* OTP Inputs */}
            <div className="flex justify-center gap-2">
              {otpInputs.map((value, index) => (
                <Input
                  key={index}
                  ref={(el) => { otpInputRefs.current[index] = el }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={value}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onPaste={index === 0 ? handleOtpPaste : undefined}
                  onKeyDown={(e) => handleOtpKeyDown(index, e)}
                  disabled={isOtpVerifying}
                  className="w-12 h-14 text-center text-xl font-semibold"
                />
              ))}
            </div>

            {/* Resend OTP */}
            <div className="text-center text-sm">
              <span className="text-muted-foreground">Didn't receive the code? </span>
              {canResendOtp ? (
                <button
                  onClick={() => sendOtp(profileData.phone)}
                  disabled={isOtpSending}
                  className="text-primary hover:underline font-medium"
                >
                  {isOtpSending ? 'Sending...' : 'Resend Code'}
                </button>
              ) : (
                <span className="text-muted-foreground">
                  Resend in {resendTimer}s
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(0)}
                disabled={isOtpVerifying}
                className="flex-1"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button
                onClick={handleOtpVerify}
                disabled={isOtpVerifying || otpInputs.join('').length !== 6}
                className="flex-1"
              >
                {isOtpVerifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Code
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: KYC (Sumsub) */}
        {currentStep === 2 && (
          <motion.div
            key="kyc"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-4">
              <h3 className="text-lg font-semibold">Identity Verification</h3>
              <p className="text-sm text-muted-foreground">
                Please complete the identity verification process
              </p>
            </div>

            <SumsubVerification
              onComplete={handleKycComplete}
              onError={(err) => onError?.(err.message || 'KYC verification failed')}
              autoStart={true}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VerificationStepper
