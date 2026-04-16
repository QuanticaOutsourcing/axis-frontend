"use client"

import { useRouter } from "next/navigation"
import { RedeemDialog } from "@/components/auth/redeem-dialog"

export default function RedeemModalPage() {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back() // Close modal and return to previous URL
    }
  }

  return <RedeemDialog open={true} onOpenChange={handleOpenChange} />
}

