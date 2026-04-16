import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"
import Link from "next/link"
import { getPlatformName } from "@/lib/platform-config"

export default function AboutUsPage() {
  const platformName = getPlatformName()
  
  return (
    <div className="bg-gray-100 dark:bg-background -mx-6 px-6 -mb-26">
      {/* Page Header with Navigation */}
      <div className="pt-0">
        <PageHeaderSimple 
          title="" 
          breadcrumbs={[{ label: "About Us" }]}
        />
      </div>

      {/* Main Content */}
      <div className="py-16 pt-10 ">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-primary font-display to-pink-700 bg-clip-text text-transparent">
              About {platformName}
            </h1>
            <p className="text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
              The Best Play and Win Social Casino
            </p>
          </header>

          {/* Main Content Sections */}
          <section className="space-y-16">
            {/* Introduction */}
            <div className="bg-card dark:bg-card/90 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-lg leading-relaxed mb-6">
                  At {platformName}, we're all about giving you the most entertaining social casino games around, designed for American players. 
                  You can jump right into the action anytime, anywhere, on any device – whether you're using a computer, phone, or tablet.
                </p>

                <p className="text-lg leading-relaxed mb-6">
                  Our casino includes everything from{" "}
                  <Link href="/slots" className="text-primary hover:text-primary/80">online slots</Link>{" "}
                  (500+ titles) and scratchcards to{" "}
                  <Link href="/slots/texas-holdem-poker" className="text-primary hover:text-primary/80">poker</Link>,{" "}
                  <Link href="/casino-games/multihand-blackjack" className="text-primary hover:text-primary/80">blackjack</Link>{" "}
                  and other{" "}
                  <Link href="/casino-games" className="text-primary hover:text-primary/80">casino games</Link>. 
                  You'll also find exciting themed games and unique titles that'll keep you coming back for more. Plus, we're always adding 
                  fresh games to our ever-growing library, so you'll never run out of new fun and joy.
                </p>

                <div className="bg-primary/10 rounded-2xl p-6 border border-primary/20">
                  <p className="text-lg leading-relaxed mb-0">
                    <Link href="/register" className="text-primary hover:text-primary/80 font-semibold">Join {platformName}</Link>{" "}
                    today and get ready to enjoy{" "}
                    <Link href="/promotions" className="text-primary hover:text-primary/80">our promotions</Link>{" "}
                    and gameplay options. Already joined {platformName}?{" "}
                    <Link href="/login" className="text-primary hover:text-primary/80 font-semibold">Login</Link>{" "}
                    and{" "}
                    <Link href="/promotions/refer-a-friend" className="text-primary hover:text-primary/80">invite your friends</Link>{" "}
                    to get rewarded even more!
                  </p>
                </div>
              </div>
            </div>

            {/* Legal Links */}
            <div className="bg-card dark:bg-card/30 backdrop-blur-sm rounded-3xl p-12 border border-border/20">
              <h2 className="text-3xl font-semibold mb-8 text-center">More About {platformName}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <Link 
                  href="/terms-of-use" 
                  className="group p-6 rounded-2xl bg-background/50 hover:bg-primary/10 border border-border/50 hover:border-primary/30 transition-all duration-300 text-center"
                >
                  <div className="text-primary group-hover:text-primary/80 font-medium">Terms of Use</div>
                </Link>
                <Link 
                  href="/privacy" 
                  className="group p-6 rounded-2xl bg-background/50 hover:bg-primary/10 border border-border/50 hover:border-primary/30 transition-all duration-300 text-center"
                >
                  <div className="text-primary group-hover:text-primary/80 font-medium">Privacy Policy</div>
                </Link>
                <Link 
                  href="/player-safety" 
                  className="group p-6 rounded-2xl bg-background/50 hover:bg-primary/10 border border-border/50 hover:border-primary/30 transition-all duration-300 text-center"
                >
                  <div className="text-primary group-hover:text-primary/80 font-medium">Player Safety Policy</div>
                </Link>
                <a 
                  href="https://cool-casino.zendesk.com/hc/en-us/requests/new" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group p-6 rounded-2xl bg-background/50 hover:bg-primary/10 border border-border/50 hover:border-primary/30 transition-all duration-300 text-center"
                >
                  <div className="text-primary group-hover:text-primary/80 font-medium">Contact Us</div>
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}