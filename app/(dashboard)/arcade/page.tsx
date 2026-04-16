import type { Metadata } from "next"
import { getArcadeGames, getCategories } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import ArcadeSEO from "@/components/arcade-seo"

export const metadata: Metadata = {
  title: "Arcade Games - Cool Casino",
  description: "Fun and exciting arcade-style games for everyone.",
}

export default async function ArcadePage() {
  const [gamesData, categories] = await Promise.all([
    getArcadeGames(100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="arcade" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Arcade" }]}
      />
      <GameGridWithPagination 
        title="Arcade Games" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="arcade"
      />
      <ArcadeSEO />
    </>
  )
}
