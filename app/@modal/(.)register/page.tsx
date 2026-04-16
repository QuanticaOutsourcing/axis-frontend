"use client"

import { useRouter } from "next/navigation"
import { RegisterDialog } from "@/components/auth/register-dialog"

export default function RegisterModalPage() {
  const router = useRouter()

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back()
    }
  }

  return <RegisterDialog open={true} onOpenChange={handleOpenChange} />
}


