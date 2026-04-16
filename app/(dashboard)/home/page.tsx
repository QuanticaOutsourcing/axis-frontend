import type { Metadata } from "next"
import { platformConfig } from "@/lib/platform-config"
import HomePageClient from "./HomePageClient"

export const metadata: Metadata = {
  title: platformConfig.title,
  description: "Discover amazing slots, table games, and arcade games from top providers.",
}

export default function HomePage() {
  return <HomePageClient />
}
