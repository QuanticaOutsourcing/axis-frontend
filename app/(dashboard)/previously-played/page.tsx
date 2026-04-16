import type { Metadata } from "next"
import PreviouslyPlayedPageClient from "./PreviouslyPlayedPageClient"

export const metadata: Metadata = {
  title: "Previously Played - Cool Casino",
  description: "Continue where you left off with your recently played games.",
}

export default function PreviouslyPlayedPage() {
  return <PreviouslyPlayedPageClient />
}
