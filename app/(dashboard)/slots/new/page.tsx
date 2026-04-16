import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import NewSlotsSEO from "@/components/newslots-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "New Slots - Cool Casino",
  description: "Discover the latest slot releases! Enhanced graphics, innovative features, and thrilling themes with huge winning potential.",
}

export default async function NewSlotsPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("new", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="new" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "New Games" }]}
      />
      <GameGridWithPagination 
        title="New Games" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="slots"
      />
      <NewSlotsSEO />
    </>
  )
}

