import Link from "next/link"

export default function TableGamesSEO() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 mt-20 space-y-8 border-t border-border">
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold tracking-tight">
          Play Table Games
        </h1>
        
        <p className="text-lg text-muted-foreground">
          Start playing your favourite online table games at Cool Casino social casino and win big. Get ready to have fun with our Texas Holdem game and more.
        </p>
        
        <h2 className="text-2xl font-display font-bold tracking-tight">
          Casino Table Games
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Table games date back hundreds of years. Interestingly, some argue that rolling dice on the street was where it all began, while others say playing cards in bars and saloons was what led to formal casino table games. The first land-based casino opened in Venice back in 1638, but it took almost 200 years for one to open in the US - and everything changed forever.
          </p>
          <p>
            Cool Casino offers the perfect mix between the excitement of land-based casinos in Las Vegas with a selection of quality table games at your fingertips, available wherever you go. Start exploring the online table games available and join in on instant rewards.
          </p>
        </div>
        
        <h2 className="text-2xl font-display font-bold tracking-tight">
          Online Table Games at Cool Casino
        </h2>
        
        <h3 className="text-xl font-display font-semibold tracking-tight">
          Poker
        </h3>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Playing online poker has never been easier - you can also start without waiting for a table. Our exciting Texas Holdem Poker game, from renowned provider Evoplay, offers the perfect combination of skill and luck for rewarding wins on a wild west saloon setting.
          </p>
        </div>
        
        <h2 className="text-2xl font-display font-bold tracking-tight">
          Free Online Table Games
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Our free online table games offer the perfect opportunity to experience the excitement and strategy of classic games like Poker and more—with no purchase necessary.
          </p>
          <p>
            Enjoy the timeless appeal of table games online, for fun, right here.
          </p>
        </div>
        
        <h2 className="text-2xl font-display font-bold tracking-tight">
          How to Play Table Games Online
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Playing table games at Cool Casino social casino is quite straightforward. Just pick your favorite game, choose your play mode and click 'Play'. That's it, the game will load, and you're ready to jump right in.
          </p>
          <p>
            Check out our game descriptions for more information on how to play a specific game.
          </p>
          <p>
            Remember you'll need to create a free online social casino account with us to start playing. It's quick and easy – plus, you'll receive a welcome bundle to get started as soon as you sign up.
          </p>
        </div>
        
        <h2 className="text-2xl font-display font-bold tracking-tight">
          Play Other Games at Cool Casino
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            If tables are not your thing, you might want to try our vast catalog of online slots,{" "}
            <Link 
              href="/slots/arcade-games" 
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              arcade games
            </Link>{" "}
            or visit our sister casino for Bingo games.
          </p>
          <p>
            Find your favorite slots easily in the following categories:
          </p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>
              <Link 
                href="/slots/epic-wins" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Epic Win Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/megaways" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Megaways Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/hold-and-win" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hold and Spin Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/tumbling-reels" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Tumble Reel Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/new" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                New Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/top" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Top Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/classic-games" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Classic Slots
              </Link>
            </li>
          </ul>
          <p>
            Sign up or log in to Cool Casino and start the fun on our social casino, with big wins awaiting.
          </p>
        </div>
      </div>
    </div>
  )
}
