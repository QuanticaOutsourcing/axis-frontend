import type { Metadata } from "next"
import FavoritesPageClient from "./FavoritesPageClient"

export const metadata: Metadata = {
  title: "My Favorites - Cool Casino",
  description: "Your favorite games collection.",
}

export default function FavoritesPage() {
  return <FavoritesPageClient />
}
