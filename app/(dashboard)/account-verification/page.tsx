import type { Metadata } from "next"
import AccountVerificationClient from "./AccountVerificationClient"

export const metadata: Metadata = {
  title: "Account Verification - Cool Casino",
  description: "Complete your KYC verification to unlock all features.",
}

export default function AccountVerificationPage() {
  return <AccountVerificationClient />
}

