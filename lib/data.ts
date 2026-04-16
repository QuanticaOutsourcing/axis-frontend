import "server-only"
import { HOME_GAME_CATEGORIES } from "./cool-casino-data/home-game-categories"
import { GAME_PROVIDERS } from "./cool-casino-data/providers/providers-data"

export type Category = { slug: string; title: string; description?: string; url?: string }
export type Provider = { slug: string; name: string }
export type Game = {
  id?: string
  slug: string
  title: string
  subtitle?: string
  type: "slots" | "table" | "arcade"
  provider: string
  categories: string[]
  imageUrl?: string
  tags?: ('new' | 'exclusive')[]
  playingCount?: number
}

export type GameCategory = {
  icon: string
  title: string
  file: string | null
  type: "static" | "dynamic"
  total_games: number
  category: boolean | null
  url: string | null
  slug: string | null
}

const CATEGORIES: Category[] = [
  { slug: "new", title: "New" },
  { slug: "top", title: "Top" },
  { slug: "classic-games", title: "Classic Games" },
  { slug: "epic-wins", title: "Epic Wins" },
  { slug: "christmas-games", title: "Christmas Games" },
  { slug: "play-the-feature", title: "Play the Feature" },
]

const PROVIDERS: Provider[] = [
  { slug: "habanero", name: "Habanero" },
  { slug: "slotmill", name: "Slotmill" },
  { slug: "yggdrasil", name: "Yggdrasil" },
  { slug: "slotopia", name: "Slotopia" },
]

export const GAMES: Game[] = [
  {
    slug: "rockin-joker",
    title: "Rockin' Joker",
    subtitle: "Rockin Joker Hold & Win",
    type: "slots",
    provider: "yggdrasil",
    categories: ["top", "new"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/03f5459a-c3ee-4fba-9503-4d5a253d688e-997-997-997.png",
    tags: ["new"],
    playingCount: 5234,
  },
  { 
    slug: "deadly-outlaws", 
    title: "Deadly Outlaws", 
    subtitle: "Deadly Outlaws",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/2243b431-2f2a-4f3b-887a-54d8b126d0f6-998-998-998.png",
    tags: [],
    playingCount: 4876,
  },
  { 
    slug: "cool-casino-vegas-rodeo", 
    title: "Cool Casino Vegas Rodeo", 
    subtitle: "Cool Casino Vegas Rodeo",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/games/CasinoVegasRodeo.pngVegasRodeo.png",
    tags: ["exclusive"],
    playingCount: 6345,
  },
  { 
    slug: "shamrock-trio", 
    title: "Shamrock Trio", 
    subtitle: "Shamrock Trio",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["new"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/28488464-b366-4df2-8a20-951edc4d0dea-1000-1000-1000.png",
    tags: ["new"],
    playingCount: 3543,
  },
  { 
    slug: "brilliant-gems", 
    title: "Brilliant Gems", 
    subtitle: "Brilliant Gems",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/2fb29192-213b-4ce6-91d2-fa5a525b23a0-1001-1001-1001.png",
    tags: [],
    playingCount: 2987,
  },
  { 
    slug: "mystic-lanterns", 
    title: "Mystic Lanterns", 
    subtitle: "Mystic Lanterns",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/df5080e7-e0ca-425e-a881-173ecadf36eb-1-1002-1002-1002.png",
    tags: [],
    playingCount: 4765,
  },
  { 
    slug: "thor-power-coins", 
    title: "Thor Power Coins", 
    subtitle: "Thor Power Coins",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/49e7feff-1c3e-4bc7-a236-9cb98dd9641b-1003-1003-1003.png",
    tags: ["exclusive"],
    playingCount: 3654,
  },
  { 
    slug: "wolf-gold-4-pack", 
    title: "Wolf Gold 4 Pack", 
    subtitle: "Wolf gold 4 pack",
    type: "slots", 
    provider: "yggdrasil", 
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/21fd4ae3-803d-4330-8b40-1bc45b0e19d3-1004-1004-1004.png",
    tags: [],
    playingCount: 7109,
  },
  {
    slug: "buffalo-wild-charge",
    title: "Buffalo Wild Charge",
    subtitle: "Buffalo Wild Charge",
    type: "slots",
    provider: "yggdrasil",
    categories: ["exclusive"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/f3c1a1f0-0311-4fa4-8024-bd307ccf96cf-1005-1005-1005.png",
    tags: ["new"],
    playingCount: 3456,
  },
  {
    slug: "lucky-penny-2",
    title: "Lucky Penny 2",
    subtitle: "Lucky Penny 2",
    type: "slots",
    provider: "yggdrasil",
    categories: ["exclusive"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/ee222b4e-53b9-4e95-b27d-a38220060057-1006-1006-1006.png",
    tags: ["exclusive", "new"],
    playingCount: 456,
  },
  {
    slug: "texas-holdem-poker",
    title: "Texas Hold'em Poker",
    subtitle: "Classic Poker",
    type: "table",
    provider: "yggdrasil",
    categories: ["top"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/03f5459a-c3ee-4fba-9503-4d5a253d688e-997-997-997.png",
    tags: [],
    playingCount: 1234,
  },
  {
    slug: "classic-dice",
    title: "Classic Dice",
    subtitle: "Arcade Dice Game",
    type: "arcade",
    provider: "yggdrasil",
    categories: ["new"],
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/2243b431-2f2a-4f3b-887a-54d8b126d0f6-998-998-998.png",
    tags: ["new"],
    playingCount: 567,
  },
]

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export const getCategories = async (): Promise<Category[]> => {
  await delay(100) // simulate IO
  return CATEGORIES
}


export const getGames = async (): Promise<Game[]> => {
  await delay(120)
  return GAMES
}

export const getGamesByCategory = async (categorySlug: string): Promise<Game[]> => {
  await delay(120)
  return GAMES.filter((g) => g.categories.includes(categorySlug))
}

// Helper function to search through all game files
const searchAllGameFiles = async (slug: string): Promise<Game | undefined> => {
  const gameFiles = [
    'all-slots-games.js',
    'top-games.js',
    'new-games.js',
    'exclusive-games.js',
    'cool-casinotastic-games.js',
    'fall-for-features-games.js',
    'three-pot-games.js',
    'treasure-spin-hunt-games.js',
    'jackpot-race-thursdays-games.js',
    'arcade-games.js',
    'branded-games.js',
    'fall-fortunes-games.js',
    'megaways-games.js',
    'tumbling-reels-games.js',
    'epic-wins-games.js',
    'hold-win-games.js',
    'play-the-feature.js',
    'classic-games.js',
    'exclusive-gold-coins-slots.js',
    'exclusive-gc-scratchcards.js',
    'infinity-slots-games.js',
    'table-games.js',
    'immortal-ways-games.js'
  ]

  for (const file of gameFiles) {
    try {
      const gameModule = await import(`./cool-casino-data/games/${file}`)
      
      // Get the games array from the imported module
      let games: any[] = []
      
      // Handle different export structures
      if (gameModule.ALL_SLOTS) {
        games = gameModule.ALL_SLOTS.games || []
      } else if (gameModule.TOP_GAMES) {
        games = gameModule.TOP_GAMES.games || []
      } else if (gameModule.NEW_GAMES) {
        games = gameModule.NEW_GAMES.games || []
      } else if (gameModule.EXCLUSIVE_GAMES) {
        games = gameModule.EXCLUSIVE_GAMES.games || []
      } else if (gameModule.CASINOTASTIC) {
        games = gameModule.CASINOTASTIC.games || []
      } else if (gameModule.FALL_FOR_FEATURES) {
        games = gameModule.FALL_FOR_FEATURES.games || []
      } else if (gameModule.BRANDED_GAMES) {
        games = gameModule.BRANDED_GAMES.games || []
      } else if (gameModule.THREE_POT_GAMES) {
        games = gameModule.THREE_POT_GAMES.games || []
      } else if (gameModule.FALL_FORTUNES) {
        games = gameModule.FALL_FORTUNES.games || []
      } else if (gameModule.TREASURE_SPIN_HUNT) {
        games = gameModule.TREASURE_SPIN_HUNT.games || []
      } else if (gameModule.JACKPOT_RACE_THURSDAYS) {
        games = gameModule.JACKPOT_RACE_THURSDAYS.games || []
      } else if (gameModule.ARCADE_GAMES) {
        games = gameModule.ARCADE_GAMES.games || []
      } else if (gameModule.HOLD_AND_WIN) {
        games = gameModule.HOLD_AND_WIN.games || []
      } else if (gameModule.PLAY_THE_FEATURE) {
        games = gameModule.PLAY_THE_FEATURE.games || []
      } else if (gameModule.CLASSIC_GAMES) {
        games = gameModule.CLASSIC_GAMES.games || []
      } else if (gameModule.EPIC_WINS) {
        games = gameModule.EPIC_WINS.games || []
      } else if (gameModule.TUMBLING_REELS) {
        games = gameModule.TUMBLING_REELS.games || []
      } else if (gameModule.IMMORTAL_WAYS) {
        games = gameModule.IMMORTAL_WAYS.games || []
      } else if (gameModule.MEGAWAYS) {
        games = gameModule.MEGAWAYS.games || []
      } else if (gameModule.TABLE_GAMES) {
        games = gameModule.TABLE_GAMES.games || []
      } else if (gameModule.EXCLUSIVE_GC_SCRATCHCARDS) {
        games = gameModule.EXCLUSIVE_GC_SCRATCHCARDS.games || []
      } else if (gameModule.EXCLUSIVE_GOLD_COINS_SLOTS) {
        games = gameModule.EXCLUSIVE_GOLD_COINS_SLOTS.games || []
      } else if (gameModule.INFINITY_SLOTS) {
        games = gameModule.INFINITY_SLOTS.games || []
      }
      
      // Search for the game by slug
      const foundGame = games.find((game: any) => {
        const gameSlug = game.slug || game.title?.toLowerCase().replace(/\s+/g, '-') || game.id
        return gameSlug === slug
      })
      
      if (foundGame) {
        // Convert to our Game type format
        return {
          slug: foundGame.slug || foundGame.title?.toLowerCase().replace(/\s+/g, '-') || foundGame.id,
          title: foundGame.title,
          subtitle: foundGame.title,
          type: file.includes('table') ? "table" as const : file.includes('arcade') ? "arcade" as const : "slots" as const,
          provider: "unknown",
          categories: [],
          imageUrl: foundGame.image_url,
          tags: [
            ...(foundGame.exclusive ? ['exclusive' as const] : []),
            ...(foundGame.new_game ? ['new' as const] : [])
          ],
          playingCount: Math.floor(Math.random() * 5000) + 100
        }
      }
    } catch (error) {
      // Continue to next file if this one fails to import
      console.warn(`Failed to import ${file}:`, error)
    }
  }
  
  return undefined
}

export const getGameBySlug = async (slug: string): Promise<Game | undefined> => {
  await delay(80)
  
  // First check the static GAMES array
  const staticGame = GAMES.find((g) => g.slug === slug)
  if (staticGame) {
    return staticGame
  }
  
  // Then search through all game files
  return await searchAllGameFiles(slug)
}

export const getGamesByType = async (type: Game["type"]): Promise<Game[]> => {
  await delay(100)
  return GAMES.filter((g) => g.type === type)
}

export const getGamesByProvider = async (providerSlug: string): Promise<Game[]> => {
  await delay(100)
  return GAMES.filter((g) => g.provider === providerSlug)
}

export async function searchGames(query: string): Promise<Game[]> {
  await delay(100)
  const lowercaseQuery = query.toLowerCase()
  return GAMES.filter(
    (game) => game.title.toLowerCase().includes(lowercaseQuery) || game.provider.toLowerCase().includes(lowercaseQuery),
  )
}

export const getRecentlyPlayedGames = async (): Promise<Game[]> => {
  await delay(100)
  // Mock recently played games - in a real app, this would come from user data
  const recentGameSlugs = ["epic-joker", "zombie-circus", "texas-holdem-poker", "classic-dice"]
  return GAMES.filter((g) => recentGameSlugs.includes(g.slug))
}

export type ProviderData = {
  id: string
  name: string
  logoUrl: string
  gameCount: number
}

export const getProviders = async (): Promise<ProviderData[]> => {
  await delay(100)
  
  // Convert the real provider data to our Provider type format
  return GAME_PROVIDERS.providers.map((provider: any) => ({
    id: provider.id,
    name: provider.title,
    logoUrl: provider.image_url,
    gameCount: Math.floor(Math.random() * 100) + 10 // Random game count for now
  }))
}

export const getGameCategories = async (): Promise<GameCategory[]> => {
  await delay(100)
  return HOME_GAME_CATEGORIES as GameCategory[]
}

export const getGamesByCategoryFile = async (categoryFile: string, limit: number = 12): Promise<Game[]> => {
  await delay(150) // Simulate API call delay
  
  try {
    // Dynamically import the game file
    const gameModule = await import(`./cool-casino-data/games/${categoryFile.replace('games/', '')}`)
    
    // Get the games array from the imported module
    let games: any[] = []
    
    // Handle different export structures
    if (gameModule.NEW_GAMES) {
      games = gameModule.NEW_GAMES.games || []
    } else if (gameModule.EXCLUSIVE_GAMES) {
      games = gameModule.EXCLUSIVE_GAMES.games || []
    } else if (gameModule.CASINOTASTIC) {
      games = gameModule.CASINOTASTIC.games || []
    } else if (gameModule.FALL_FOR_FEATURES) {
      games = gameModule.FALL_FOR_FEATURES.games || []
    } else if (gameModule.BRANDED_GAMES) {
      games = gameModule.BRANDED_GAMES.games || []
    } else if (gameModule.THREE_POT_GAMES) {
      games = gameModule.THREE_POT_GAMES.games || []
    } else if (gameModule.FALL_FORTUNES) {
      games = gameModule.FALL_FORTUNES.games || []
    } else if (gameModule.TREASURE_SPIN_HUNT) {
      games = gameModule.TREASURE_SPIN_HUNT.games || []
    } else if (gameModule.JACKPOT_RACE_THURSDAYS) {
      games = gameModule.JACKPOT_RACE_THURSDAYS.games || []
    } else if (gameModule.ARCADE_GAMES) {
      games = gameModule.ARCADE_GAMES.games || []
    } else if (gameModule.HOLD_AND_WIN) {
      games = gameModule.HOLD_AND_WIN.games || []
    } else if (gameModule.PLAY_THE_FEATURE) {
      games = gameModule.PLAY_THE_FEATURE.games || []
    } else if (gameModule.CLASSIC_GAMES) {
      games = gameModule.CLASSIC_GAMES.games || []
    } else if (gameModule.EPIC_WINS) {
      games = gameModule.EPIC_WINS.games || []
    } else if (gameModule.TOP_GAMES) {
      games = gameModule.TOP_GAMES.games || []
    } else if (gameModule.TUMBLING_REELS) {
      games = gameModule.TUMBLING_REELS.games || []
    } else if (gameModule.IMMORTAL_WAYS) {
      games = gameModule.IMMORTAL_WAYS.games || []
    } else if (gameModule.MEGAWAYS) {
      games = gameModule.MEGAWAYS.games || []
    } else if (gameModule.ALL_SLOTS) {
      games = gameModule.ALL_SLOTS.games || []
    } else if (gameModule.TABLE_GAMES) {
      games = gameModule.TABLE_GAMES.games || []
    } else if (gameModule.EXCLUSIVE_GC_SCRATCHCARDS) {
      games = gameModule.EXCLUSIVE_GC_SCRATCHCARDS.games || []
    } else if (gameModule.EXCLUSIVE_GOLD_COINS_SLOTS) {
      games = gameModule.EXCLUSIVE_GOLD_COINS_SLOTS.games || []
    } else if (gameModule.INFINITY_SLOTS) {
      games = gameModule.INFINITY_SLOTS.games || []
    }
    
    // Convert to our Game type format and limit results
    const convertedGames: Game[] = games.slice(0, limit).map((game: any) => ({
      slug:  game.slug || game.title.toLowerCase().replace(/\s+/g, '-') || game.id,
      title: game.title,
      subtitle: game.title,
      type: "slots" as const, // Default to slots, could be determined by category
      provider: "unknown",
      categories: [],
      imageUrl: game.image_url,
      tags: [
        ...(game.exclusive ? ['exclusive' as const] : []),
        ...(game.new_game ? ['new' as const] : [])
      ],
      playingCount: Math.floor(Math.random() * 5000) + 100 // Random playing count
    }))
    
    return convertedGames
  } catch (error) {
    console.error(`Error loading games for ${categoryFile}:`, error)
    return []
  }
}
