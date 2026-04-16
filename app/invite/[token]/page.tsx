'use client'

import Cookies from 'js-cookie'
import { useParams, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

export default function InvitePage() {
  const router = useRouter()
  const params = useParams()
  const token = params?.token as string

  useEffect(() => {
    if (token) {
      // Determine if we're in local development
      const isLocal = typeof window !== 'undefined' &&
        (location.hostname === 'localhost' || /^[0-9:.]+$/.test(location.hostname))

      // Extract root domain for cross-subdomain cookie
      const getDomainFromUrl = (url: string): string | undefined => {
        try {
          const urlObj = new URL(url)
          const hostname = urlObj.hostname
          const parts = hostname.split('.')
          if (parts.length >= 2) {
            return '.' + parts.slice(-2).join('.')
          }
          return undefined
        } catch {
          return undefined
        }
      }

      // Cookie options
      const cookieOptions: {
        expires: number
        path: string
        domain?: string
        sameSite?: 'strict' | 'lax' | 'none'
        secure?: boolean
      } = {
        expires: 7, // 7 days
        path: '/'
      }

      // In production, configure for cross-subdomain
      if (!isLocal) {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_API_URL
        const rootDomain = baseUrl ? getDomainFromUrl(baseUrl) : undefined

        if (rootDomain) {
          cookieOptions.domain = rootDomain
          cookieOptions.sameSite = 'none'
          cookieOptions.secure = true
        }
      }

      // Save token in cookie
      Cookies.set('invite_token', token, cookieOptions)

      console.log('[InvitePage] Saved invite token:', token)

      // Redirect to home with registration prompt
      router.push('/?authPrompt=register')
    } else {
      router.push('/')
    }
  }, [token, router])

  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-4 text-center px-4">
        <Loader2 className="h-12 w-12 animate-spin text-pink-500" />
        <h1 className="text-2xl font-bold">Processing your invite...</h1>
        <p className="text-muted-foreground">You'll be redirected shortly</p>
      </div>
    </div>
  )
}
