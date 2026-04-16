"use client"

import { useRouter } from "next/navigation"
import { AccountVerificationDialog } from "@/components/auth/account-verification-dialog"

export default function AccountVerificationModalPage() {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back() // Close modal and return to previous URL
    }
  }

  return <AccountVerificationDialog open={true} onOpenChange={handleOpenChange} />
}

