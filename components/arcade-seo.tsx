import Link from "next/link"

export default function ArcadeSEO() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 mt-20 space-y-8 border-t border-border">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">
          <strong>Arcade Games</strong>
        </h1>
        
        <p className="text-lg text-muted-foreground">
          Explore the best arcade games for free and prepare to have a blast. From Plinko to Classic Dice, these are top rated releases that will take your gaming experience to the next level.
        </p>
        
        <h2 className="text-2xl font-bold tracking-tight">
          <strong>Start Playing Arcade Games Online at Cool Casino</strong>
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Welcome to our list of arcade online games at Cool Casino, with titles that will shake things up and keep you entertained for a long time.
          </p>
          <p>
            After being a familiar presence offline, arcade games have moved one level up with hundreds of online titles being created by renowned providers. This is the reason why our arcade online games have modern interfaces, engaging gameplay and promise enticing wins.
          </p>
          <p>Our current selection includes:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>
              <Link 
                href="/slots/classic-mines" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Classic Mines
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/classic-dice" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Classic Dice
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/hilo-deluxe" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hilo Deluxe
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/classic-hilo" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Classic Hilo
              </Link>
            </li>
          </ul>
          <p>Discover your favorites now.</p>
        </div>
        
        <h2 className="text-2xl font-bold tracking-tight">
          <strong>What Are Arcade Games and Why Should You Play?</strong>
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Arcade games have existed for a couple of decades now, with their peak in the 70s. These were games that you could find everywhere, which relied on basic mechanics and graphics to dish out instant thrills as you popped a quarter in the machine.
          </p>
          <p>
            Some of the best arcade games from the time were Pac-Man and Space Invaders, which have transcended generations.
          </p>
        </div>
        
        <h2 className="text-2xl font-bold tracking-tight">
          <strong>Play Free Online Arcade Games</strong>
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            As always, be it arcade games, blackjack, poker or slots, you can hop in on the fun for free at Cool Casino. There's no purchase necessary for you to discover and enjoy no strings attached fun with top rated arcade games.
          </p>
          <p>
            Sign up to Cool Casino today and get your welcome bundle to start your gaming journey with us.
          </p>
        </div>
        
        <h2 className="text-2xl font-bold tracking-tight">
          <strong>Want to Find Other Games?</strong>
        </h2>
        
        <div className="space-y-4 text-muted-foreground">
          <p>
            Maybe you have changed your mind, of you're ready to try something different. It's alright - there are many possibilities at Cool Casino.
          </p>
          <p>
            You can start by checking our{" "}
            <Link 
              href="/slots" 
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              hundreds of online slots
            </Link>{" "}
            and start spinning those reels. There are many types of slots you can choose from, such as:
          </p>
          <ul className="list-disc list-inside space-y-2 ml-4">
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
                href="/slots/classic-games" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Classic Slots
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
                href="/slots/play-the-feature" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Play the Feature Slots
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/epic-wins" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Epic Wins
              </Link>
            </li>
            <li>
              <Link 
                href="/slots/tumbling-reels" 
                className="text-primary hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Tumbling Reels
              </Link>
            </li>
          </ul>
          <p>
            Or you might prefer{" "}
            <Link 
              href="/casino-games" 
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              classic casino games
            </Link>{" "}
            such as{" "}
            <Link 
              href="/casino-games/texas-holdem-poker" 
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Poker
            </Link>.
          </p>
          <p>Whatever the game, we've got you covered.</p>
        </div>
      </div>
    </div>
  )
}
