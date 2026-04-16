import Link from "next/link"
import Image from "next/image"

export function SplashFooter() {
  return (
    <footer className="bg-gradient-to-b from-background/95 to-muted/20 backdrop-blur-xl border-t border-border/30">
      <div className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-12">
            
            {/* Casino Games Section */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground font-display">
                Casino Games
              </h2>
              <div className="space-y-3">
                <Link 
                  href="/slots" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Online Slots
                </Link>
                <Link 
                  href="/slots/new" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  New Slots
                </Link>
                <Link 
                  href="/slots/top" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Top Slots
                </Link>
                <Link 
                  href="/slots/classic-games" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Classic Slots
                </Link>
                <Link 
                  href="/table-games" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Table Games
                </Link>
              </div>
            </div>

            {/* Features and Mechanics Section */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground font-display">
                Features & Mechanics
              </h2>
              <div className="space-y-3">
                <Link 
                  href="/slots/megaways" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Megaways
                </Link>
                <Link 
                  href="/slots/hold-and-win" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Hold and Win
                </Link>
                <Link 
                  href="/slots/tumbling-reels" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Tumbling Reels
                </Link>
                <Link 
                  href="/slots/play-the-feature" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Play the Feature
                </Link>
                <Link 
                  href="/slots/epic-wins" 
                  className="block text-muted-foreground hover:text-foreground transition-all duration-200 hover:translate-x-1 text-base font-medium"
                >
                  Epic Wins
                </Link>
              </div>
            </div>

            {/* Company Information */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground font-display">
                Company
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed">
                    Copyright © 2025 Inimitable Solutions Ltd. All rights reserved.
                  </p>
                  <p className="text-sm leading-relaxed">
                    Cool Casino.com is owned and operated by Inimitable Solutions Limited.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm leading-relaxed">
                    Registered address: 4 Candy Town, Lapland, NO11 1EA, North Pole
                  </p>
                  <p className="text-sm leading-relaxed">
                    Company number: 28912
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm leading-relaxed">
                    Email:{" "}
                    <a 
                      href="mailto:support@cool-casino.com" 
                      className="text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      support@cool-casino.com
                    </a>
                  </p>
                  <p className="text-sm leading-relaxed">
                    Website:{" "}
                    <a 
                      href="https://www.coolcasino.com" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      www.imt-group.com
                    </a>
                  </p>
                  <p className="text-sm leading-relaxed">
                    Support (24/7):{" "}
                    <a 
                      href="tel:+14243717304" 
                      className="text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      +1 (392) 329-4281
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-border/20 via-border/70 dark:from-border/80 dark:via-border dark:to-border/80 to-border/20 mb-10"></div>

          {/* Bottom Section */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Legal Links */}
            <div className="flex flex-wrap items-center gap-6">
              <Link 
                href="/terms-of-use" 
                className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
              >
                Terms of Use
              </Link>
              <Link 
                href="/player-safety" 
                className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
              >
                Player Safety
              </Link>
              <Link 
                href="/privacy" 
                className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
              >
                Privacy Policy
              </Link>
            </div>

            {/* Social Media Icons */}
            <div className="flex items-center gap-6">
              <a 
                href="https://www.facebook.com/cool-casinodotcom" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Facebook"
              >
                <Image 
                  src="https://cool-casino.s3.amazonaws.com/frontend/facebook-2024-66-66-66.png"
                  alt="Facebook"
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
              </a>
              <a 
                href="https://x.com/cool-casinodotcom" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="X (Twitter)"
              >
                <Image 
                  src="https://cool-casino.s3.amazonaws.com/frontend/twitter-black-67-67-67.png"
                  alt="X (Twitter)"
                  width={40}
                  height={40}
                  className="w-10 h-10 dark:invert"
                />
              </a>
              <a 
                href="https://www.instagram.com/cool-casinodotcom/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Instagram"
              >
                <Image 
                  src="https://cool-casino.s3.amazonaws.com/frontend/instagram-2024-68-68-68.png"
                  alt="Instagram"
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
              </a>
              <a 
                href="https://www.youtube.com/@cool-casinodotcom" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="YouTube"
              >
                <Image 
                  src="https://cool-casino.s3.amazonaws.com/frontend/youtube-2024-69-69-69.png"
                  alt="YouTube"
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
              </a>
            </div>
          </div>

          {/* Final Copyright */}
          <div className="mt-8 pt-6 border-t border-border/30">
            <p className="text-center text-muted-foreground text-sm">
              Copyright © 2025 Inimitable Solutions Ltd
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
