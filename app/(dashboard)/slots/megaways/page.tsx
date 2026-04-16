import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import MegawaysSEO from "@/components/megaways-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Megaways Slots - Cool Casino",
  description: "Unleash thousands of ways to win with Megaways slots! Every spin brings explosive action with cascading wins and unlimited multipliers.",
}

export default async function MegawaysPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("megaways", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="megaways" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Megaways" }]}
      />
      <GameGridWithPagination 
        title="Megaways" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        // gameType="megaways"
      />
      <MegawaysSEO />
    </>
  )
}

