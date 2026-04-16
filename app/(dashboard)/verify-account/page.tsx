import type { Metadata } from "next"
import VerifyAccountClient from "./VerifyAccountClient"

export const metadata: Metadata = {
  title: "Verify Account - Cool Casino",
  description: "Verify your account details to redeem winnings faster.",
}

export default function VerifyAccountPage() {
  return <VerifyAccountClient />
}

