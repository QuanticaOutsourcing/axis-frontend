// Client-safe games data export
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

export const GAMES: Game[] = [
  {
    slug: "rockin-joker-hold-win",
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
    imageUrl: "https://cool-casino.s3.amazonaws.com/games/CasinoVegasRodeo.png",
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

