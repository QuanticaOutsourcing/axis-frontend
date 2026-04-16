import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import TumblingReelsSEO from "@/components/tumblingreels-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Tumbling Reels Slots - Cool Casino",
  description: "Watch symbols cascade and multiply your wins! Tumbling Reels slots deliver chain reactions of prizes with every spin.",
}

export default async function TumblingReelsPage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("tumbling-reels-games", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="tumbling-reels" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Tumbling Reels" }]}
      />
      <GameGridWithPagination 
        title="Tumbling Reels" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="tumbling-reels-games"
      />
      <TumblingReelsSEO />
    </>
  )
}

