import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import EpicWinsSEO from "@/components/epicwins-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Epic Wins Slots - Cool Casino",
  description: "Chase mind-blowing rewards with Epic Wins slots! High volatility games with massive prizes over 10,000x your spin.",
}

export default async function EpicWinsPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("epic-wins-games", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="epic-wins" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Epic Wins" }]}
      />
      <GameGridWithPagination 
        title="Epic Wins" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="epic-wins-games"
      />
      <EpicWinsSEO />
    </>
  )
}

