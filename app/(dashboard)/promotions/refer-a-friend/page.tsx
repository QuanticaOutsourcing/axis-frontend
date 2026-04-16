"use client"

import Image from "next/image"
import Link from "next/link"
import { ChevronDown, Copy, Loader2 } from "lucide-react"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { 
  ReferralLinksApi, 
  ReferralSystemApi,
  ReferralLinkResponseDto,
  UserReferralStatsDto,
  ReferralTermsDto,
  ReferralSettingsResponseDto
} from "corebridge"

export default function ReferAFriendPage() {
  const { isAuthenticated, isLoading } = useAuth()
  
  // State for referral data
  const [linkData, setLinkData] = useState<ReferralLinkResponseDto | null>(null)
  const [stats, setStats] = useState<UserReferralStatsDto | null>(null)
  const [terms, setTerms] = useState<ReferralTermsDto | null>(null)
  const [activeSettings, setActiveSettings] = useState<ReferralSettingsResponseDto[] | null>(null)
  const [dataLoading, setDataLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Build referral URL
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.cool-casino.com')
  const referralLink = linkData?.code 
    ? `${baseUrl}/invite/${linkData.code}` 
    : ''

  // Fetch referral data
  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated) {
        setDataLoading(false)
        return
      }

      try {
        setDataLoading(true)
        setError(null)

        // Fetch all data in parallel
        const [link, statsData, termsData, settings] = await Promise.all([
          ReferralLinksApi.generateMyReferralLink(),
          ReferralSystemApi.getMyReferralStats(),
          ReferralSystemApi.getReferralTerms().catch(() => null),
          ReferralSystemApi.getActiveSettings().catch(() => [])
        ])

        setLinkData(link)
        setStats(statsData)
        setTerms(termsData)
        setActiveSettings(settings)

        console.log('[ReferAFriend] Loaded referral data:', { link, statsData, termsData, settings })
      } catch (err) {
        console.error('[ReferAFriend] Failed to fetch referral data:', err)
        setError('Failed to load referral data. Please try again later.')
      } finally {
        setDataLoading(false)
      }
    }

    if (!isLoading) {
      fetchData()
    }
  }, [isAuthenticated, isLoading])

  // Copy link to clipboard
  const handleCopyLink = () => {
    if (!referralLink) return
    navigator.clipboard.writeText(referralLink)
    toast.success("Referral link copied to clipboard!")
  }

  // Share link
  const handleShare = async () => {
    if (!referralLink) return

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join Cool Casino!',
          text: 'Sign up with my referral link and get bonus coins!',
          url: referralLink
        })
      } catch (err) {
        // User cancelled or share failed, fallback to copy
        handleCopyLink()
      }
    } else {
      // Fallback for browsers without Web Share API
      handleCopyLink()
    }
  }

  // Calculate total rewards from settings
  const totalRewards = (activeSettings ?? []).reduce(
    (acc, s) => ({
      gc: acc.gc + (s.inviterRewards?.gc ?? 0),
      fc: acc.fc + (s.inviterRewards?.fc ?? 0)
    }),
    { gc: 0, fc: 0 }
  )

  // Format rewards for display
  const formatRewards = (gc: number, fc: number): { gcText: string; fcText: string } => {
    return {
      gcText: `GC ${gc.toLocaleString('en-US')}`,
      fcText: `FREE SC ${fc.toLocaleString('en-US')}`
    }
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To invite friends and earn rewards - please login or sign up to Cool Casino.com!"
      />
    )
  }

  // Show loading state while fetching referral data
  if (dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-pink-500" />
          <p className="text-muted-foreground">Loading your referral data...</p>
        </div>
      </div>
    )
  }

  // Use dynamic rewards or fallback to defaults
  const displayRewards = totalRewards.gc > 0 || totalRewards.fc > 0 
    ? formatRewards(totalRewards.gc, totalRewards.fc)
    : formatRewards(6000, 30) // Default values

  return (
    <div className="promo-page bg-background">
      <div className="acontainer mx-auto px-0 md:px-4 max-w-4xl">
        {/* Breadcrumbs */}
        <div className="mb-4">
          <BreadcrumbHeader
            breadcrumbs={[
              { label: "Home", href: "/home" },
              { label: "Promotions", href: "/promotions" },
              { label: "Refer a Friend" }
            ]}
          />
        </div>

        <div className="space-y-0 relative rounded-t-2xl overflow-hidden">
        <div className="absolute inset-0 z-0">
              <Image
                src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fdf32de04c0e8469cb9b94c66e80fd1fb"
                alt=""
                fill
                className="!h-auto"
              />
            </div>
          {/* Hero Banner with Background */}
          <div className="w-full relative z-1 rounded-t-2xl overflow-hidden">           
            {/* Foreground Image Layer */}
            <div className="relative z-10">
              <Image
                src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F1adb3bfe7e6949a99df1e3d22eb3d315"
                alt={`Refer a Friend - Get ${displayRewards.gcText} + ${displayRewards.fcText} for every buddy you bring!`}
                width={1576}
                height={400}
                className="w-full h-auto rounded-t-2xl"
                sizes="(max-width: 768px) 100vw, 896px"
                priority
              />
            </div>
          </div>

          {/* Invite Link Section - White/Light Background */}
          <div className="bg-gradient-to-b -mt-[40px] z-10 relative md:mx-10 mx-3 rounded-2xl z-10 from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 px-8 md:px-12 py-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Left side - Link and Buttons */}
                <div className="flex-1 space-y-4 w-full">
                  <h2 className="text-2xl md:text-3xl font-display font-bold tracking-tight">Your Unique Invite Link</h2>
                  <div className="text-lg font-medium text-pink-600 dark:text-pink-400 break-all">
                    {referralLink || 'Generating your link...'}
                  </div>
                  <div className="flex gap-3">
                    <Button 
                      variant="default" 
                      size="default"
                      onClick={handleShare}
                      disabled={!referralLink}
                    >
                      Share
                    </Button>
                    <Button 
                      variant="default" 
                      size="default"
                      onClick={handleCopyLink}
                      disabled={!referralLink}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                </div>
                
                {/* Right side - QR Code */}
                <div className="flex-shrink-0">
                  <div className="bg-white p-2 rounded-lg border-4 border-black">
                  <svg
                                width="128"
                                height="128"
                                className="styles_qrCode__8bIx7"
                                viewBox="0 0 29 29"
                              >
                                <path fill="#FFF" d="M0 0h29v29H0z" shapeRendering="crispEdges"></path>
                                <path
                                  d="M0 0h7v1H0zm8 0h1v1H8zm2 0h2v1h-2zm3 0h1v1h-1zm3 0h2v1h-2zm3 0h1v1h-1zm3 0h7v1h-7zM0 1h1v1H0zm6 0h1v1H6zm2 0h3v1H8zm6 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm4 0h1v1h-1zm6 0h1v1h-1zM0 2h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm3 0h1v1H9zm4 0h1v1h-1zm2 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h3v1h-3zm4 0h1v1h-1zM0 3h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm2 0h1v1H8zm2 0h1v1h-1zm2 0h6v1h-6zm7 0h1v1h-1zm3 0h1v1h-1zm2 0h3v1h-3zm4 0h1v1h-1zM0 4h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm7 0h3v1h-3zm6 0h2v1h-2zm3 0h1v1h-1zm2 0h3v1h-3zm4 0h1v1h-1zM0 5h1v1H0zm6 0h1v1H6zm4 0h2v1h-2zm9 0h2v1h-2zm3 0h1v1h-1zm6 0h1v1h-1zM0 6h7v1H0zm8 0h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h7v1h-7zM8 7h5v1H8zm6 0h2v1h-2zm3 0h2v1h-2zM0 8h1v1H0zm2 0h2v1H2zm3 0h3v1H5zm4 0h1v1H9zm2 0h1v1h-1zm4 0h4v1h-4zm7 0h1v1h-1zm3 0h1v1h-1zm2 0h2v1h-2zM1 9h1v1H1zm2 0h1v1H3zm6 0h6v1H9zm7 0h5v1h-5zm6 0h3v1h-3zm6 0h1v1h-1zM0 10h1v1H0zm2 0h1v1H2zm2 0h3v1H4zm6 0h1v1h-1zm4 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm5 0h2v1h-2zm3 0h2v1h-2zM0 11h1v1H0zm2 0h2v1H2zm3 0h1v1H5zm3 0h1v1H8zm3 0h1v1h-1zm2 0h1v1h-1zm7 0h1v1h-1zm2 0h3v1h-3zm6 0h1v1h-1zM0 12h1v1H0zm2 0h1v1H2zm3 0h7v1H5zm8 0h1v1h-1zm3 0h2v1h-2zm3 0h1v1h-1zm6 0h2v1h-2zM0 13h2v1H0zm4 0h2v1H4zm4 0h1v1H8zm2 0h1v1h-1zm5 0h1v1h-1zm2 0h3v1h-3zm4 0h3v1h-3zm5 0h3v1h-3zM0 14h1v1H0zm2 0h6v1H2zm7 0h2v1H9zm3 0h1v1h-1zm2 0h1v1h-1zm3 0h8v1h-8zm9 0h3v1h-3zM2 15h3v1H2zm5 0h1v1H7zm2 0h2v1H9zm3 0h1v1h-1zm3 0h1v1h-1zm3 0h2v1h-2zm5 0h2v1h-2zm4 0h1v1h-1zM1 16h1v1H1zm2 0h4v1H3zm5 0h2v1H8zm3 0h1v1h-1zm3 0h3v1h-3zm4 0h1v1h-1zm2 0h2v1h-2zm4 0h2v1h-2zm3 0h1v1h-1zM2 17h2v1H2zm3 0h1v1H5zm3 0h5v1H8zm7 0h1v1h-1zm2 0h1v1h-1zm3 0h1v1h-1zm3 0h1v1h-1zm2 0h3v1h-3zM0 18h1v1H0zm2 0h2v1H2zm3 0h2v1H5zm4 0h3v1H9zm4 0h3v1h-3zm5 0h1v1h-1zm4 0h2v1h-2zm4 0h1v1h-1zM2 19h1v1H2zm6 0h2v1H8zm3 0h5v1h-5zm6 0h3v1h-3zm9 0h1v1h-1zM1 20h1v1H1zm3 0h1v1H4zm2 0h2v1H6zm3 0h2v1H9zm4 0h2v1h-2zm3 0h3v1h-3zm4 0h7v1h-7zM8 21h1v1H8zm8 0h1v1h-1zm4 0h1v1h-1zm4 0h5v1h-5zM0 22h7v1H0zm8 0h5v1H8zm6 0h1v1h-1zm2 0h5v1h-5zm6 0h1v1h-1zm2 0h2v1h-2zm3 0h1v1h-1zM0 23h1v1H0zm6 0h1v1H6zm2 0h1v1H8zm2 0h6v1h-6zm9 0h2v1h-2zm5 0h2v1h-2zm4 0h1v1h-1zM0 24h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm3 0h1v1H9zm7 0h2v1h-2zm4 0h5v1h-5zm6 0h3v1h-3zM0 25h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm2 0h1v1H8zm2 0h1v1h-1zm6 0h2v1h-2zm5 0h1v1h-1zm3 0h2v1h-2zm4 0h1v1h-1zM0 26h1v1H0zm2 0h3v1H2zm4 0h1v1H6zm2 0h1v1H8zm8 0h1v1h-1zm2 0h4v1h-4zm5 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zM0 27h1v1H0zm6 0h1v1H6zm3 0h3v1H9zm5 0h3v1h-3zm5 0h3v1h-3zm4 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zM0 28h7v1H0zm8 0h6v1H8zm10 0h5v1h-5zm7 0h1v1h-1zm2 0h1v1h-1z"
                                  shapeRendering="crispEdges"
                                ></path>
                              </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works - Three Cards with Background */}
          <div className="px-8 md:px-12 py-12 border-x">
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Send Invites */}
                <div className="relative pt-24 flex flex-col">
                  {/* Decorative Image - Positioned Absolutely Behind */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 z-0 w-32 h-32">
                    <Image
                      src="https://cool-casino.s3.amazonaws.com/frontend/card-bg-phone-32-32-32.png"
                      alt=""
                      width={128}
                      height={128}
                      className="object-contain"
                    />
                  </div>
                  {/* Card Wrapper with Pink Border */}
                  <div className="relative flex-1 flex flex-col">
                    {/* Pink Background Border */}
                    <div className="absolute inset-0 w-[92%] mx-auto -top-[12px] h-[calc(100%+24px)] bg-gradient-to-b from-pink-500 to-pink-400 rounded-2xl" />
                    {/* White Card */}
                    <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl shadow-lg py-8 px-6 flex-1 flex flex-col justify-center">
                      <div className="relative text-center space-y-3">
                        <h3 className="text-xl font-display font-bold tracking-tight text-black dark:text-white">Send your invites</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          Share your link or QR code with all your friends
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: Nudge Friends */}
                <div className="relative pt-24 flex flex-col">
                  {/* Decorative Image - Positioned Absolutely Behind */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 z-0 w-32 h-32">
                    <Image
                      src="https://cool-casino.s3.amazonaws.com/frontend/card-bg-people-33-33-33.png"
                      alt=""
                      width={128}
                      height={128}
                      className="object-contain"
                    />
                  </div>
                  {/* Card Wrapper with Pink Border */}
                  <div className="relative flex-1 flex flex-col">
                    {/* Pink Background Border */}
                    <div className="absolute inset-0 w-[92%] mx-auto -top-[12px] h-[calc(100%+24px)] bg-gradient-to-b from-pink-500 to-pink-400 rounded-2xl" />
                    {/* White Card */}
                    <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl shadow-lg py-8 px-6 flex-1 flex flex-col justify-center">
                      <div className="relative text-center space-y-3">
                        <h3 className="text-xl font-display font-bold tracking-tight text-black dark:text-white">Nudge your friends</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          They must sign up and purchase a Gold Coin Package of $9.99+
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 3: Get Rewards */}
                <div className="relative pt-24 flex flex-col">
                  {/* Decorative Image - Positioned Absolutely Behind */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 z-0 w-32 h-32">
                    <Image
                      src="https://cool-casino.s3.amazonaws.com/frontend/card-bg-coins-34-34-34.png"
                      alt=""
                      width={128}
                      height={128}
                      className="object-contain"
                    />
                  </div>
                  {/* Card Wrapper with Pink Border */}
                  <div className="relative flex-1 flex flex-col">
                    {/* Pink Background Border */}
                    <div className="absolute inset-0 w-[92%] mx-auto -top-[12px] h-[calc(100%+24px)] bg-gradient-to-b from-pink-500 to-pink-400 rounded-2xl" />
                    {/* White Card */}
                    <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl shadow-lg py-8 px-6 flex-1 flex flex-col justify-center">
                      <div className="relative text-center space-y-3">
                        <h3 className="text-xl font-display font-bold tracking-tight text-black dark:text-white">Get your rewards</h3>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          <span className="text-[#fa9a01] font-bold">{displayRewards.gcText}</span> + <span className="text-[#10d11f] font-bold">{displayRewards.fcText}</span>
                          <br />
                          in your account for <span className="font-bold">EVERYONE</span> who qualifies
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="px-8 md:px-12 py-8 border-x">
            <div className="max-w-4xl mx-auto">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-300 dark:divide-gray-700">
                  <div className="text-center pt-4 md:pt-0">
                    <div className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Friends Invited:</div>
                    <div className="text-3xl font-bold text-pink-500">{stats?.crewRecruited ?? 0}</div>
                  </div>
                  <div className="text-center pt-4 md:pt-0">
                    <div className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Friends Qualified:</div>
                    <div className="text-3xl font-bold text-pink-500">{stats?.crewQualified ?? 0}</div>
                  </div>
                  <div className="text-center pt-4 md:pt-0">
                    <div className="text-lg font-bold text-gray-700 dark:text-gray-300 mb-2">Rewards Earned:</div>
                    <div className="text-3xl font-bold text-[#10d11f]">SC {stats?.totalFcEarned?.toLocaleString('en-US') ?? 0}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* No Limits Section */}
          <div className="px-8 md:px-12 py-12 pt-6 border-x">
            <div className="max-w-4xl mx-auto flex items-center justify-center gap-4">
              <div className="w-12 h-12 flex-shrink-0">
                <svg viewBox="0 0 27 31" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                  <g clipPath="url(#clip0_42435_4605)">
                    <path
                      d="M22.3945 26.1606C27.5175 20.9568 27.5175 12.5198 22.3945 7.31595C17.2715 2.11215 8.96544 2.11215 3.84243 7.31595C-1.28057 12.5198 -1.28057 20.9568 3.84243 26.1606C8.96544 31.3644 17.2715 31.3644 22.3945 26.1606Z"
                      fill="#FCAB28"
                    />
                    <path
                      d="M0 16.7383C0 17.463 0.0579869 18.1743 0.167658 18.8683C2.0724 19.9625 4.27275 20.588 6.61681 20.588C13.862 20.588 19.7351 14.6223 19.7351 7.26281C19.7351 6.53743 19.6771 5.82613 19.5674 5.13275C17.6627 4.03859 15.4623 3.41309 13.1183 3.41309C5.87307 3.41245 0 9.37878 0 16.7383Z"
                      fill="#FFCE45"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_42435_4605">
                      <rect width="26.2372" height="30.0634" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </div>
              <p className="text-2xl font-bold text-black dark:text-white font-display tracking-tight uppercase">No limits on number of referrals</p>
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-background px-8 md:px-12 py-8 mt-0 border-x rounded-b-lg border-b relative z-10">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-start gap-4 p-6 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 rounded-lg mb-8">
                <div className="flex-shrink-0 mt-1">
                  <svg className="w-8 h-8" viewBox="0 0 28 27" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="13.6132" cy="13.5" rx="13.6132" ry="13.5" fill="url(#paint0_linear_40048_6392)" />
                    <path
                      d="M11.1113 20V18.4969L12.4402 18.222V11.8706L11.0013 11.5957V10.0834H14.9331V18.222L16.262 18.4969V20H11.1113ZM12.3486 7.91131V5.70254H14.9331V7.91131H12.3486Z"
                      fill="white"
                    />
                    <defs>
                      <linearGradient id="paint0_linear_40048_6392" x1="0" y1="27" x2="27.2229" y2="27.0035" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#C71CB8" />
                        <stop offset="1" stopColor="#FE139C" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div>
                  <span className="font-bold">IMPORTANT:</span>
                  <span className="ml-2">Your friend must not already be signed up to Cool Casino.com or Cool CasinoBingo.com</span>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="pt-8 border-t relative z-20">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="terms" className="border-none">
                    <AccordionTrigger className="hover:no-underline group [&>svg]:hidden">
                      <div className="flex items-center justify-between w-full">
                        <h2 className="text-2xl font-display font-bold tracking-tight">Terms and Conditions</h2>
                        <Button variant="outline" size="sm" className="ml-4 gap-2 group-data-[state=open]:bg-accent" type="button">
                          <span className="group-data-[state=open]:hidden">Show Terms</span>
                          <span className="hidden group-data-[state=open]:inline">Hide Terms</span>
                          <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                        </Button>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="prose prose-sm max-w-none dark:prose-invert bg-card/50 p-6 rounded-lg">
                        {/* Dynamic terms from API if available (supports HTML) */}
                        {terms?.inviterTerms ? (
                          <div 
                            className="[&_ol]:list-decimal [&_ol]:list-outside [&_ol]:ml-6 [&_ol]:space-y-3 [&_a]:underline [&_a]:text-pink-500 hover:[&_a]:text-pink-600"
                            dangerouslySetInnerHTML={{ __html: terms.inviterTerms }} 
                          />
                        ) : (
                          <ol className="list-decimal list-outside ml-6 space-y-3">
                            <li>This promotion is valid from 28 May, 2025 until further notice.</li>
                            <li>
                              The previous promotion running from 22 May 2025 to 27 May 2025 offered a boosted reward of 8,000 Gold Coins 
                              and 40 Sweepstakes Coins - for the Referrer to qualify for the May boosted reward the invited friend must 
                              have signed up using the unique link provided by the Referrer and purchase at least one Gold Coin package 
                              of $9.99 or more by 30 May 2025. All referrals of players signing up after this date will qualify for the 
                              standard reward detailed below.
                            </li>
                            <li>
                              The Invite a Friend Promotion ("Promotion") is offered by Inimitable Solutions Limited ("Sponsor") 
                              in connection with the Sweepstakes offered on cool-casino.com ("Site").
                            </li>
                            <li>In order for a Referrer (defined below) to be eligible to receive a Referral Reward, the following criteria must be met:</li>
                            <li style={{ textIndent: '1em' }}>
                              The Invited Friend (defined below) must use the unique link provided by the Referrer to register an account on the site; and
                            </li>
                            <li style={{ textIndent: '1em' }}>
                              The Invited Friend must purchase at least one gold coin package of $9.99 or more on the site.
                            </li>
                            <li style={{ textIndent: '1em' }}>
                              The invited Friend must purchase at least one gold coin package of $9.99 or more in order for the Referrer 
                              to qualify for the boosted reward.
                            </li>
                            <li>Referrers may earn a maximum of one (1) Referral Reward per Invited Friend.</li>
                            <li>
                              The standard Referral Reward is 6,000 Gold Coins and 30 Sweepstakes Coins. The value of the Referral Reward 
                              is subject to change, in Sponsor's sole discretion.
                            </li>
                            <li>
                              Occasionally the reward is boosted for promotional periods, only referrals that qualify during the boosted 
                              period will be eligible for the boosted reward. Boosted reward - <strong>22nd to 27th May 2025</strong>: 
                              8,000 Gold Coins and 40 Sweepstakes Coins. Referral links must be sent during the promotion period. 
                              Referred players must qualify by purchasing a package of $9.99 or more by 30th May 2025. All referrals 
                              of players signing up after this date will qualify for the standard reward detailed above.
                            </li>
                            <li>
                              The Referral Reward(s) may be issued only to Referrers. Invited Friends are not eligible to receive any 
                              Referral Reward(s).
                            </li>
                            <li>
                              Approved Referral Rewards will be credited to Referrer's Account within 24 hours of the Invited Friend's 
                              eligible gold coin purchase.
                            </li>
                            <li>Within the Invite Friends section on the Site players will be able to view the status of their invited friends:</li>
                            <li style={{ textIndent: '1em' }}>
                              Friends invited: This shows how many Invited Friends have been invited using the personalized link and have 
                              registered an Account.
                            </li>
                            <li style={{ textIndent: '1em' }}>
                              Friends qualified: This shows how many Invited Friends have been invited using the personalized link and 
                              have made an eligible Gold Coin package purchases of $9.99 or more.
                            </li>
                            <li style={{ textIndent: '1em' }}>
                              Rewards earned: This shows how many Sweepstakes Coins have already been credited to the Referrer's Account 
                              as a result of their Invited friends creating an Account and making an eligible Gold Coin purchase.
                            </li>
                            <li>
                              Sponsor reserves the right to cancel, suspend, and/or modify the Promotion, these Terms of Use, or any 
                              part thereof, with immediate effect owing to circumstances outside its reasonable control and only where 
                              circumstances make it unavoidable if any fraud, technical failures or any other factor beyond Sponsor's 
                              reasonable control impairs the integrity or proper functioning of the Promotion, as determined by Sponsor 
                              in its sole discretion.
                            </li>
                            <li>
                              Sponsor reserves the right in its sole discretion to disqualify any individual it finds to be tampering 
                              with the referral process or the operation of the Promotion or to be acting in violation of these Terms 
                              of Use or in an unsportsmanlike or disruptive manner.
                            </li>
                            <li>
                              Any attempt by any person to deliberately undermine the legitimate operation of the Promotion may be in 
                              violation of criminal and civil law, and, should such an attempt be made, Sponsor reserves the right to 
                              seek damages from any such person to the fullest extent permitted by law. Sponsor's failure to enforce 
                              any portion of these Terms of Use shall not constitute a waiver of this provision.
                            </li>
                            <li>
                              In the event of modifying these Terms of Use, Referrer and/or Invited Friends' continued participation 
                              constitutes acceptance of the modified terms.
                            </li>
                            <li>No alternative reward can or will be offered.</li>
                            <li>
                              In order to be eligible, the Invited Friend must not already have any Account with the brands owned by 
                              Inimitable Solutions Limited (including but not limited to cool-casino.com). The Invited Friend must join 
                              the same site as the Referrer.
                            </li>
                            <li>Duplicate accounts are not permitted.</li>
                            <li>
                              Invite a Friend Links are not permitted to be posted publicly on forums, adverts or any other method open 
                              to abuse, determined in Sponsor's sole discretion. Any user found to be posting the link inappropriately 
                              will have their Account closed.
                            </li>
                            <li>
                              In order to be eligible to receive the Referral Reward, Referrers must ensure that the correct link is 
                              used, and the criteria are met.
                            </li>
                            <li>
                              Invited Friends must be eligible to participate on the website and create an Account in order for the 
                              Referrer to receive Referral Rewards. Further, Invited Friends must accept the Terms of Use, sweepstakes 
                              rules, privacy policies, and any other terms applicable to creation of an Account and participation on the Site.
                            </li>
                            <li>
                              "Referrer" is a player who has provided their unique "invite a friend" link to another person. "Invited Friend" 
                              is the player who used the "invite a friend" personalized link to register an account.
                            </li>
                            <li>
                              Any customer deemed to be abusing this promotion will be removed from future promotions, prizes won during 
                              the promotion will be forfeited and we may suspend or close the account of that customer.
                            </li>
                            <li>We reserve the right to withdraw, change or amend any promotion at any time.</li>
                            <li>
                              This offer is subject to the <Link href="/terms-of-use" className="underline">Terms of Use</Link> and{' '}
                              <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link>.
                            </li>
                            <li>
                              No purchase is necessary to play Sweepstakes Coin games. Please Refer to{' '}
                              <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link> for further information.
                            </li>
                            <li>
                              As a condition of claiming any prize under this promotion, Eligible Entrants may be required to complete 
                              Know Your Customer ("KYC") verification (if not already completed), including providing valid identification 
                              and other requested documentation to confirm eligibility and compliance with applicable rules. Failure to 
                              satisfactorily complete KYC verification within a reasonable timeframe may result in the prize being withheld, 
                              forfeited, or otherwise deemed invalid at our sole discretion.{' '}
                              <Link href="http://cool-casino.com/" className="underline" target="_blank" rel="noopener noreferrer">Cool Casino.com</Link>{' '}
                              reserves the right to determine, in its reasonable discretion, whether KYC requirements have been met.
                            </li>
                          </ol>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
