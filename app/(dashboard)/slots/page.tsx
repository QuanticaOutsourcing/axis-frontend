import type { Metadata } from "next"
import { getSlotsGames, getCategories } from "@/app/actions/games"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import SlotsSEO from "@/components/slots-seo"

export const metadata: Metadata = {
  title: "Slots - Cool Casino",
  description: "Discover our amazing collection of slot games from top providers.",
}

export default async function SlotsPage() {
  const [gamesData, categories] = await Promise.all([
    getSlotsGames(100, 1), // Get initial 100 games on server
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="slots" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots" }]}
      />
      <GameGridWithPagination 
        title="All Slots" 
        initialGames={gamesData.games} 
        initialPagination={gamesData.pagination}
        gameType="slots"
      />
      <SlotsSEO />
    </>
  )
}
