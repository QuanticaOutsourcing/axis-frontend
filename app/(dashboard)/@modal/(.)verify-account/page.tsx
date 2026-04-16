"use client"

import { useRouter } from "next/navigation"
import { VerifyAccountDialog } from "@/components/auth/verify-account-dialog"

export default function VerifyAccountModalPage() {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back() // Close modal and return to previous URL
    }
  }

  return <VerifyAccountDialog open={true} onOpenChange={handleOpenChange} />
}

