import type { Metadata } from "next"
import { getTableGames, getCategories } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import TableGamesSEO from "@/components/tablegames-seo"

export const metadata: Metadata = {
  title: "Table Games - Cool Casino",
  description: "Play classic casino table games like poker and blackjack.",
}

export default async function TableGamesPage() {
  const [gamesData, categories] = await Promise.all([
    getTableGames(100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="table-games" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Table Games" }]}
      />
      <GameGridWithPagination 
        title="Table Games" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="table-games"
      />
      <TableGamesSEO />
    </>
  )
}
