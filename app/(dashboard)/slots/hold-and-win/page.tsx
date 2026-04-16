import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import HoldAndWinSEO from "@/components/holdandwin-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Hold and Win Slots - Cool Casino",
  description: "Experience the thrill of Hold and Win slots! Lock winning symbols and spin again to chase massive jackpots and epic prizes.",
}

export default async function HoldAndWinPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("hold-win-games", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="hold-win-games" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Hold and Win" }]}
      />
      <GameGridWithPagination 
        title="Hold and Win" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="hold-win-games"
      />
      <HoldAndWinSEO />
    </>
  )
}

