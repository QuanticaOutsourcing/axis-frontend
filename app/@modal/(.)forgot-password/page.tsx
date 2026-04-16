"use client"

import { useRouter } from "next/navigation"
import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog"

export default function ForgotPasswordModalPage() {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back()
    }
  }

  return <ForgotPasswordDialog open={true} onOpenChange={handleOpenChange} />
}

