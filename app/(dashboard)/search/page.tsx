import type { Metadata } from "next"
import { searchGames, getGamesByCategoryFile } from "@/lib/data"
import PageHeader from "@/app/(shared)/components/PageHeader"
import GameGridWithFavorites from "@/components/game-grid-with-favorites"
import { InlineGameSearch } from "@/components/inline-game-search"

type Props = { searchParams: { query?: string } }

export const metadata: Metadata = {
  title: "Search Games - Cool Casino",
  description: "Search for your favorite games.",
}

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.query || ""
  const games = query ? await searchGames(query) : []
  const topGames = await getGamesByCategoryFile("top-games.js", 12)

  return (
    <div className="space-y-6">
      <PageHeader
        title={""}
        description={""}
        // title={query ? `Search Results for "${query}"` : "Search Games"}
        // description={query ? `Found ${games.length} games matching your search.` : "Browse top games or search for your favorites."}
        breadcrumbs={[{ label: "Home", href: "/home" }, { label: "Search" }]}
      />

      {/* Show inline command interface when no search query */}
      {!query && (
        <div className="max-w-2xl mx-auto pt-1 md:pt-12">
          <InlineGameSearch defaultResults={topGames} />
        </div>
      )}

      {query && <GameGridWithFavorites title={`Search Results for "${query}"`} games={games} />}

      {query && games.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No games found for "{query}". Try a different search term.</p>
        </div>
      )}
    </div>
  )
}
