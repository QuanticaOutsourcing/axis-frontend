import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import TopGamesSEO from "@/components/topgames-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Top Games - Slots - Cool Casino",
  description: "Discover our most popular and top-rated slot games.",
}

export default async function TopGamesPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("top", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="top" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Top Games" }]}
      />
      <GameGridWithPagination 
        title="Top Games" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="top"
      />
      <TopGamesSEO />
    </>
  )
}
