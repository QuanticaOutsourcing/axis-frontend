import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import ClassicSlotsSEO from "@/components/classicslots-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Classic Slots - Cool Casino",
  description: "Experience the nostalgia of classic slots! Old-school fruit machines with simple gameplay, traditional symbols, and exciting wins.",
}

export default async function ClassicGamesPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("classic-games", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="classic-games" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Classic Games" }]}
      />
      <GameGridWithPagination 
        title="Classic Games" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="classic-games"
      />
      <ClassicSlotsSEO />
    </>
  )
}

