import { 
  Cherry, History, Heart, TrendingUp, Spade, Sparkles, Star, 
  Zap, Bomb, Building2, Award, Coins, Trophy, Compass, 
  Gamepad2, Hand, CirclePlay, Clock, Flame, Shuffle, 
  Infinity, Gem, Ticket, Grape, Home, LucideIcon
} from "lucide-react"

// Icon mapping for category slugs/titles
export const categoryIcons: Record<string, LucideIcon> = {
  // Main navigation (matching sidebar.tsx)
  'home': Home,
  'new': Sparkles,
  'previously-played': History,
  'favorites': Heart,
  'top': TrendingUp,
  'table-games': Spade,
  'slots': Cherry,
  
  // Game categories
  'exclusive-games': Star,
  'recommended': TrendingUp,
  'cool-casinotastic-games': Zap,
  'fall-for-features': Bomb,
  'providers': Building2,
  'branded-games': Award,
  '3pot-games': Coins,
  'fall-fortunes': Grape,
  'fall-fortunes-games': Grape,
  'cool-casino-treasure-spin-hunt': Compass,
  'treasure-spin-hunt': Compass,
  'jackpot-race-thursdays': Trophy,
  'arcade': Gamepad2,
  'hold-and-win': Hand,
  'play-the-feature': CirclePlay,
  'classic-games': Clock,
  'epic-wins': Flame,
  'tumbling-reels': Shuffle,
  'immortal-ways-games': Infinity,
  'megaways': Gem,
  'exclusive-gc-scratchcards': Ticket,
  'exclusive-gold-coins-slots': Coins,
  'infinity-slots': Infinity,
}

export function getCategoryIcon(slug?: string, title?: string): LucideIcon {
  // Try to match by slug first
  if (slug && categoryIcons[slug]) {
    return categoryIcons[slug]
  }
  
  // Try to match by title (lowercase and hyphenated)
  if (title) {
    const titleKey = title.toLowerCase().replace(/\s+/g, '-')
    if (categoryIcons[titleKey]) {
      return categoryIcons[titleKey]
    }
  }
  
  // Default icon
  return Cherry
}

