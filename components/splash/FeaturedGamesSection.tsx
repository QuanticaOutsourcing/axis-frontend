"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { GAMES } from "@/lib/games-data"
const slideUpVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.6,
      staggerChildren: 0.15
    }
  }
}

const scaleInVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
}

const slideInLeftVariants = {
  hidden: { opacity: 0, x: -100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
}

const slideInRightVariants = {
  hidden: { opacity: 0, x: 100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
}

export function FeaturedGamesSection() {
  // Map the first 6 games to the format needed for the component
  const games = GAMES.slice(0, 6).map(game => ({
    href: `/${game.type}/${game.slug}`,
    src: game.imageUrl || "/placeholder.jpg",
    alt: game.title
  }))

  return (
    <>
    <section className="py-0 relative pb-12">
            {/* Category Navigation Section */}
            <section className="mb-8">
        <div className="container mx-auto px-6">
          <motion.div 
            className="max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div 
              variants={slideUpVariants}
              className="flex flex-wrap justify-center gap-4"
            >
              <Link href="/slots">
              <Button variant="outline" className="px-8 cursor-pointer py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
              Slots
                </Button>
              </Link>
              <Link href="/slots/new">
              <Button variant="outline" className="px-8 cursor-pointer py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                  New Games
                </Button>
              </Link>
              <Link href="/slots/top">
              <Button variant="outline" className="px-8 cursor-pointer py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                  Top Games
                </Button>
              </Link>
              <Link href="/slots/epic-wins">
              <Button variant="outline" className="px-8 cursor-pointer py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                  Epic Wins
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
      {/* Left Character */}
      <motion.div 
        className="absolute left-0 bottom-0 z-10 hidden lg:block"
        variants={slideInLeftVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <img 
          src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F7f714ef112c0401fb5e8437aeb7f2141?format=webp&width=2000"
          alt="Character"
          className="w-60 h-auto object-contain"
        />
      </motion.div>

      {/* Right Character */}
      <motion.div 
        className="absolute right-0 bottom-0 z-10 hidden lg:block"
        variants={slideInRightVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <img 
          src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fe66f572d005f42ff9a26c4afc3e4d72f?format=webp&width=2000"
          alt="Character"
          className="w-54 h-auto object-contain"
        />
      </motion.div>

      <div className="container mx-auto px-6">
        <motion.div 
          className="max-w-6xl mx-auto relative"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="flex flex-wrap justify-center gap-4">
            {games.map((game, index) => (
              <motion.div
                key={index}
                variants={scaleInVariants}
                className="w-[104px] flex-shrink-0"
              >
                <Link href={game.href} className="group">
                  <div className="relative overflow-hidden rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 aspect-[2/3] bg-muted">
                    <img 
                      src={game.src}
                      alt={game.alt}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

            {/* Original Content Section */}
      <section className="py-0 pt-8">
        <div className="container mx-auto px-6">
          <motion.div 
            className="max-w-5xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            <motion.div 
              variants={slideUpVariants}
              className="max-w-none mb-12"
            >
              <div className="bg-gradient-to-br text-foreground/90 from-card/50 to-card/30 p-6 rounded-2xl text-base border bg-muted/10 border-border/30 mb-6 w-[700px] max-w-full mx-auto">
                <p className="mb-4 leading-relaxed">
                  Enjoy the latest social casino games at Cool Casino! With hundreds of new releases from{" "}
                  <Link href="/providers" className="text-primary hover:text-primary/80 transition-colors font-medium">
                    top software providers
                  </Link>{" "}
                  like{" "}
                  <Link href="/providers/rubyplay" className="text-primary hover:text-primary/80 transition-colors font-medium">
                    Ruby Play
                  </Link>
                  ,{" "}
                  <Link href="/providers/relax-gaming" className="text-primary hover:text-primary/80 transition-colors font-medium">
                    Relax Gaming
                  </Link>{" "}
                  or{" "}
                  <Link href="/providers/3oaks-gaming" className="text-primary hover:text-primary/80 transition-colors font-medium">
                    3 Oaks Gaming
                  </Link>{" "}
                  at your fingertips, to name a few.
                </p>
                
                <ul className="space-y-3 mb-4 pl-8 max-2xl mx-auto">
                  <li className="flex items-start">
                    <span className="text-primary mr-2 mt-0.5 text-sm">•</span>
                    <span>
                      Hit{" "}
                      <Link href="/slots" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        online slots
                      </Link>{" "}
                      like{" "}
                      <Link href="/slots/hot-triple-sevens-hold-and-win" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Hot Triple Sevens Hold and Win
                      </Link>{" "}
                      or{" "}
                      <Link href="/slots/lion-gems-hold-and-win" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Lion Gems Hold and Win
                      </Link>
                      .
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2 mt-0.5 text-sm">•</span>
                    <span>
                      Explore exciting mechanics like{" "}
                      <Link href="/slots/megaways" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Megaways
                      </Link>
                      ,{" "}
                      <Link href="/slots/hold-and-win" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Hold & Win
                      </Link>
                      ,{" "}
                      <Link href="/slots/tumbling-reels" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Tumbling Reels
                      </Link>
                      , and{" "}
                      <Link href="/slots/play-the-feature" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        Play the Feature
                      </Link>
                      .
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2 mt-0.5 text-sm">•</span>
                    <span>
                      Play{" "}
                      <Link href="/slots/classic-games" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        classic slots
                      </Link>{" "}
                      and arcade games for nostalgia or{" "}
                      <Link href="/table-games" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        table games
                      </Link>{" "}
                      and jackpot slots for{" "}
                      <Link href="/slots/epic-wins" className="text-primary hover:text-primary/80 transition-colors font-medium">
                        epic wins
                      </Link>
                      . Cool Casino has it all.
                    </span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2 mt-0.5 text-sm">•</span>
                    <span>Win real prizes and claim new daily rewards.</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-primary mr-2 mt-0.5 text-sm">•</span>
                    <span>No purchase necessary - Cool Casino is always free to play!</span>
                  </li>
                </ul>
                
                <p className="leading-relaxed">
                  No matter what you've got your heart set on, there's always a new casino-style game to play at Cool Casino. 
                  No purchase necessary, and the best chances to win real prizes.
                </p>
              </div>
              
              {/* Explore Games Button */}
              <motion.div 
                variants={slideUpVariants}
                className="flex justify-center mt-8"
              >
                <Link href="/slots">
                  <Button 
                    size="lg"
                    className="px-12 py-4 text-lg rounded-xl bg-primary text-background dark:text-foreground hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    Explore Games
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>  
  
    </section>
        {/* Cool Divider */}
        <div
  className="mt-0 hidden lg:block"
  builder-id="builder-75e3fc5206c6436883d092cfb0c6a6eb"
>
  <picture>
    <img
      role="presentation"
      loading="lazy"
      className="bg-black"
      src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=2000"
      srcSet="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=100 100w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=200 200w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=400 400w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=800 800w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=1200 1200w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=1600 1600w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=2000 2000w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=638 638w, https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F98975b6aa14d4fc9b840be08d9198913?width=998 998w"
      sizes="(max-width: 638px) 100vw,  (max-width: 998px) 100vw, 143vw"
    />
  </picture>
  <div className="builder-image-sizer css-172tras"> </div>
</div>
    </>
  )
}
