"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { LoginDialog } from "@/components/auth/login-dialog"

export default function LoginModalPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Get redirect parameter from URL, default to /home if not provided
  const redirectTo = searchParams.get('redirect') || '/home'

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back()
    }
  }

  return <LoginDialog open={true} onOpenChange={handleOpenChange} redirectTo={redirectTo} />
}


