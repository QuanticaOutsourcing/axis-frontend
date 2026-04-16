import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getCategories, getGamesByCategory } from "@/app/actions/games"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import GameGridFull from "@/components/game-grid-full"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import GameDisplay from "@/components/game-display"

export const dynamicParams = true
export const dynamic = 'force-dynamic'

type Props = { params: { slug: string } }

export default async function SlotSlugPage({ params }: Props) {
  // Check if it's a category
  const categories = await getCategories()
  const category = categories.find((c) => c.slug === params.slug && c.slug !== 'top')

  if (category) {
    const games = await getGamesByCategory(category.slug || params.slug, 100)

    return (
      <>
        <div className="pt-4 -mx-3 md:-mx-0">
          <CategoryTabs categories={categories} active={category.slug} />
        </div>
        <BreadcrumbHeader
          breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: category.title }]}
        />
        <GameGridFull title={`${category.title} Slots`} games={games} />
      </>
    )
  }

  // It's a game — game data (provider, title, image) comes from Redux (set in lobby)
  // The aggregator validates the game when creating the session
  const gameData = {
    id: params.slug,
    title: params.slug,
    type: 'slots'
  }

  return (
    <>
      <BreadcrumbHeader 
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: params.slug }]} 
      />
      <GameDisplay game={gameData} gameType="slots" />
    </>
  )
}
