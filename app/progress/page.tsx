import React from "react"
import Link from "next/link"
import { Check, X, ExternalLink } from "lucide-react"

interface RouteInfo {
  route: string
  examples: string[]
  exists: boolean
  complete: boolean
}

const routes: RouteInfo[] = [
  {
    route: "/",
    examples: ["https://www.cool-casino.com"],
    exists: true,
    complete: true
  },
  {
    route: "/about-us",
    examples: ["https://www.cool-casino.com/about-us"],
    exists: true,
    complete: true
  },
  {
    route: "/arcade",
    examples: [
      "https://www.cool-casino.com/arcade/classic-dice",
      "https://www.cool-casino.com/arcade/classic-mines",
      "https://www.cool-casino.com/arcade/classic-hilo"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/cookie-policy",
    examples: ["https://www.cool-casino.com/cookie-policy"],
    exists: true,
    complete: true
  },
  {
    route: "/favorites",
    examples: ["https://www.cool-casino.com/favorites"],
    exists: true,
    complete: true
  },
  {
    route: "/home",
    examples: ["https://www.cool-casino.com/home"],
    exists: true,
    complete: true
  },
  {
    route: "/location/restricted",
    examples: ["https://www.cool-casino.com/location/restricted"],
    exists: true,
    complete: true
  },
  {
    route: "/location/verification",
    examples: ["https://www.cool-casino.com/location/verification"],
    exists: true,
    complete: true
  },
  {
    route: "/login",
    examples: ["https://www.cool-casino.com/login"],
    exists: true,
    complete: true
  },
  {
    route: "/my-account",
    examples: ["https://www.cool-casino.com/my-account"],
    exists: true,
    complete: true
  },
  {
    route: "/notifications",
    examples: ["https://www.cool-casino.com/notifications"],
    exists: true,
    complete: true
  },
  {
    route: "/player-safety",
    examples: ["https://www.cool-casino.com/player-safety"],
    exists: true,
    complete: true
  },
  {
    route: "/previously-played",
    examples: ["https://www.cool-casino.com/previously-played"],
    exists: true,
    complete: true
  },
  // {
  //   route: "/previously-played/[slug]",
  //   examples: ["https://www.cool-casino.com/previously-played/[slug]"],
  //   exists: true,
  //   complete: false
  // },
  {
    route: "/privacy",
    examples: ["https://www.cool-casino.com/privacy"],
    exists: true,
    complete: true
  },
  {
    route: "/promotions",
    examples: ["https://www.cool-casino.com/promotions"],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/collect-free-coins",
    examples: [
      "https://www.cool-casino.com/promotions/collect-free-coins",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/refer-a-friend",
    examples: [
      "https://www.cool-casino.com/promotions/refer-a-friend",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/tuesdays-hold-and-win-tournaments",
    examples: [
      "https://www.cool-casino.com/promotions/tuesdays-hold-and-win-tournaments",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/howl-o-win-weekends",
    examples: [
      "https://www.cool-casino.com/promotions/howl-o-win-weekends",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/death-drops-and-hallowins",
    examples: [
      "https://www.cool-casino.com/promotions/death-drops-and-hallowins",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/promotions/[slug]",
    examples: [
      "https://www.cool-casino.com/promotions/cool-casino-new-slots-league",
      "https://www.cool-casino.com/promotions/cool-casino-treasure-spin-hunt",
      "https://www.cool-casino.com/promotions/weekend-win-rush-tournament"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/providers",
    examples: ["https://www.cool-casino.com/providers"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/bgaming",
    examples: ["https://www.cool-casino.com/providers/bgaming"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/rubyplay",
    examples: ["https://www.cool-casino.com/providers/rubyplay"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/relax-gaming",
    examples: ["https://www.cool-casino.com/providers/relax-gaming"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/fantasma-games",
    examples: ["https://www.cool-casino.com/providers/fantasma-games"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/habanero",
    examples: ["https://www.cool-casino.com/providers/habanero"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/playson",
    examples: ["https://www.cool-casino.com/providers/playson"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/3oaks-gaming",
    examples: ["https://www.cool-casino.com/providers/3oaks-gaming"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/booming-games",
    examples: ["https://www.cool-casino.com/providers/booming-games"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/evoplay",
    examples: ["https://www.cool-casino.com/providers/evoplay"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/slotmill",
    examples: ["https://www.cool-casino.com/providers/slotmill"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/octopus",
    examples: ["https://www.cool-casino.com/providers/octopus"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/kalamba-games",
    examples: ["https://www.cool-casino.com/providers/kalamba-games"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/print-studios",
    examples: ["https://www.cool-casino.com/providers/print-studios"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/spade-gaming",
    examples: ["https://www.cool-casino.com/providers/spade-gaming"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/slotopia",
    examples: ["https://www.cool-casino.com/providers/slotopia"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/gaming-corps",
    examples: ["https://www.cool-casino.com/providers/gaming-corp"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/avatar-ux",
    examples: ["https://www.cool-casino.com/providers/avatar-ux"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/swintt",
    examples: ["https://www.cool-casino.com/providers/swintt"],
    exists: true,
    complete: true
  },
  {
    route: "/providers/[provider]",
    examples: [
      "https://www.cool-casino.com/providers/habanero",
      "https://www.cool-casino.com/providers/slotmill",
      "https://www.cool-casino.com/providers/yggdrasil",
      "https://www.cool-casino.com/providers/slotopia"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/quests",
    examples: ["https://www.cool-casino.com/quests"],
    exists: true,
    complete: true
  },
  {
    route: "/register",
    examples: ["https://www.cool-casino.com/register"],
    exists: true,
    complete: true
  },
  {
    route: "/search",
    examples: ["https://www.cool-casino.com/search"],
    exists: true,
    complete: true
  },
  {
    route: "/slots",
    examples: ["https://www.cool-casino.com/slots"],
    exists: true,
    complete: true
  },
  {
    route: "/slots/[category]",
    examples: [
      "https://www.cool-casino.com/slots/new",
      "https://www.cool-casino.com/slots/play-the-feature",
      "https://www.cool-casino.com/slots/top",
      "https://www.cool-casino.com/slots/classic-games",
      "https://www.cool-casino.com/slots/epic-wins",
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/megaways",
    examples: [
      "https://www.cool-casino.com/slots/megaways"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/hold-and-win",
    examples: [
      "https://www.cool-casino.com/slots/hold-and-win"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/tumbling-reels",
    examples: [
      "https://www.cool-casino.com/slots/tumbling-reels"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/play-the-feature",
    examples: [
      "https://www.cool-casino.com/slots/play-the-feature"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/epic-wins",
    examples: [
      "https://www.cool-casino.com/slots/epic-wins"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/top",
    examples: [
      "https://www.cool-casino.com/slots/top"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/new",
    examples: [
      "https://www.cool-casino.com/slots/new"
    ],  
    exists: true,
    complete: true
  },
  {
    route: "/slots/classic-games",
    examples: [
      "https://www.cool-casino.com/slots/classic-games"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/slots/[game]",
    examples: [
      "https://www.cool-casino.com/slots/epic-joker",
      "https://www.cool-casino.com/slots/zombie-circus",
      "https://www.cool-casino.com/slots/wildchemy",
      "https://www.cool-casino.com/slots/the-great-pigsby",
      "https://www.cool-casino.com/slots/ignite-the-night",
      "https://www.cool-casino.com/slots/its-time"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/store",
    examples: ["https://www.cool-casino.com/store"],
    exists: true,
    complete: true
  },
  {
    route: "/sweepstakes-rules",
    examples: ["https://www.cool-casino.com/sweepstakes-rules"],
    exists: true,
    complete: true
  },
  {
    route: "/sweet-spin",
    examples: ["New feature route"],
    exists: true,
    complete: true
  },
  {
    route: "/table-games",
    examples: ["https://www.cool-casino.com/table-games"],
    exists: true,
    complete: true
  },
  {
    route: "/table-games/[game]",
    examples: [
      "https://www.cool-casino.com/table-games/texas-holdem-poker",
      "https://www.cool-casino.com/table-games/classic-dice",
      "https://www.cool-casino.com/table-games/classic-hilo",
      "https://www.cool-casino.com/table-games/classic-mines",
      "https://www.cool-casino.com/table-games/classic-multihand-blackjack"
    ],
    exists: true,
    complete: true
  },
  {
    route: "/terms-of-use",
    examples: ["https://www.cool-casino.com/terms-of-use"],
    exists: true,
    complete: true
  },
  {
    route: "/tournaments",
    examples: ["New feature route"],
    exists: true,
    complete: true
  },
  {
    route: "/transactions",
    examples: ["https://www.cool-casino.com/transactions"],
    exists: true,
    complete: true
  },
  {
    route: "/vip",
    examples: ["https://www.cool-casino.com/vip"],
    exists: true,
    complete: true
  },
  {
    route: "/wheel",
    examples: ["New feature route"],
    exists: true,
    complete: true
  }
]

// Additional pages not in initial scope
const additionalRoutes: RouteInfo[] = [
  {
    route: "/document-upload",
    examples: ["/document-upload"],
    exists: true,
    complete: true
  },
  {
    route: "/my-profile-details",
    examples: ["/my-profile-details"],
    exists: true,
    complete: true
  },
  {
    route: "/redeem",
    examples: ["/redeem"],
    exists: true,
    complete: true
  },
  {
    route: "/verify-account",
    examples: ["/verify-account"],
    exists: true,
    complete: true
  },
  {
    route: "/account-verification",
    examples: ["/account-verification"],
    exists: true,
    complete: true
  },
  {
    route: "/otp",
    examples: ["/otp"],
    exists: true,
    complete: true
  },
  {
    route: "/forgot-password",
    examples: ["/forgot-password"],
    exists: true,
    complete: true
  },
  {
    route: "/404",
    examples: ["/404"],
    exists: true,
    complete: true
  },
  {
    route: "/confirm-email",
    examples: ["/confirm-email"],
    exists: true,
    complete: true
  },
  {
    route: "/change-password",
    examples: ["/change-password"],
    exists: true,
    complete: true
  }

]

export default function PrototyprPage() {
  // Calculate progress statistics
  const totalRoutes = routes.length + additionalRoutes.length
  const existingRoutes = routes.filter(route => route.exists).length + additionalRoutes.filter(route => route.exists).length
  const completeRoutes = routes.filter(route => route.complete).length + additionalRoutes.filter(route => route.complete).length
  
  const existsPercentage = Math.round((existingRoutes / totalRoutes) * 100)
  const completePercentage = Math.round((completeRoutes / totalRoutes) * 100)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Cool Casino Route Prototype</h1>
        <p className="text-muted-foreground mb-6">
          Overview of all routes in the Cool Casino application with their status and examples.
        </p>
        
        {/* Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Exists Progress */}
          <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Pages Exist</h3>
              <span className="text-sm text-muted-foreground">
                {existingRoutes} / {totalRoutes} ({existsPercentage}%)
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${existsPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Complete Progress */}
          <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-6 border border-border/50">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Pages Complete</h3>
              <span className="text-sm text-muted-foreground">
                {completeRoutes} / {totalRoutes} ({completePercentage}%)
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${completePercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-border">
          <thead>
            <tr className="bg-muted">
              <th className="border border-border p-4 text-left font-semibold">Route</th>
              <th className="border border-border p-4 text-left font-semibold">Examples</th>
              <th className="border border-border p-4 text-center font-semibold">Exists</th>
              <th className="border border-border p-4 text-center font-semibold">Complete</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((route, index) => (
              <tr key={index} className="hover:bg-muted/50">
                <td className="border border-border p-4">
                  {route.route.includes('[') ? (
                    <span className="text-muted-foreground flex items-center gap-2">
                      {route.route}
                      <ExternalLink className="h-4 w-4" />
                    </span>
                  ) : (
                    <Link 
                      href={route.route} 
                      className="text-primary hover:underline flex items-center gap-2"
                    >
                      {route.route}
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  )}
                </td>
                <td className="border border-border p-4">
                  <div className="space-y-1">
                    {route.examples.map((example, exampleIndex) => (
                      <div key={exampleIndex} className="text-sm text-muted-foreground">
                        {example}
                      </div>
                    ))}
                  </div>
                </td>
                <td className="border border-border p-4 text-center">
                  {route.exists ? (
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  ) : (
                    <X className="h-5 w-5 text-red-500 mx-auto" />
                  )}
                </td>
                <td className="border border-border p-4 text-center">
                  {route.complete ? (
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  ) : (
                    <X className="h-5 w-5 text-red-500 mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Additional Pages (separate section) */}
      <div className="mt-12">
        <h2 className="text-2xl font-semibold mb-2">Additional Pages (Not in initial scope)</h2>
        <p className="text-muted-foreground mb-6">Tracked separately from core scope.</p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-border">
            <thead>
              <tr className="bg-muted">
                <th className="border border-border p-4 text-left font-semibold">Route</th>
                <th className="border border-border p-4 text-left font-semibold">Examples</th>
                <th className="border border-border p-4 text-center font-semibold">Exists</th>
                <th className="border border-border p-4 text-center font-semibold">Complete</th>
              </tr>
            </thead>
            <tbody>
              {additionalRoutes.map((route, index) => (
                <tr key={index} className="hover:bg-muted/50">
                  <td className="border border-border p-4">
                    <Link href={route.route} className="text-primary hover:underline flex items-center gap-2">
                      {route.route}
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </td>
                  <td className="border border-border p-4">
                    <div className="space-y-1">
                      {route.examples.map((example, exampleIndex) => (
                        <div key={exampleIndex} className="text-sm text-muted-foreground">{example}</div>
                      ))}
                    </div>
                  </td>
                  <td className="border border-border p-4 text-center">
                    {route.exists ? (
                      <Check className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-red-500 mx-auto" />
                    )}
                  </td>
                  <td className="border border-border p-4 text-center">
                    {route.complete ? (
                      <Check className="h-5 w-5 text-green-500 mx-auto" />
                    ) : (
                      <X className="h-5 w-5 text-red-500 mx-auto" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Legend:</h3>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li><strong>Route:</strong> The relative URL path in the application</li>
          <li><strong>Examples:</strong> Sample URLs that would match this route</li>
          <li><strong>Exists:</strong> Whether the page file exists in the codebase</li>
          <li><strong>Complete:</strong> Whether the page is fully implemented (to be updated as you build)</li>
        </ul>
      </div>
    </div>
  )
}
