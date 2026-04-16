import type { Metadata } from "next"
import RedeemClient from "./RedeemClient"

export const metadata: Metadata = {
  title: "Prize Redemption - Cool Casino",
  description: "Redeem your Sweepstakes Coins for cash prizes.",
}

export default function RedeemPage() {
  return <RedeemClient />
}
