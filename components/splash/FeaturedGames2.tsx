"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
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
  const games = [
    {
      href: "/slots/hit-the-gold",
      src: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F52dabd75d804420f818802dd18f49de8?format=webp&width=2000",
      alt: "Hit the Gold Hold and Win"
    },
    {
      href: "/slots/black-wolf",
      src: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fbe3db8459fd44ee7afbfdbaab80add23?format=webp&width=2000",
      alt: "Black Wolf Hold and Win Slot"
    },
    {
      href: "/slots/epic-joker",
      src: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Feeae9bf774504d73bfa85e39acae7521",
      alt: "Epic Joker Slot"
    },
    {
      href: "/slots/3-big-barrels-buffalo",
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-63-63.jpg",
      alt: "3 Big Barrels Buffalo"
    },
    {
      href: "/slots/hot-triple-sevens-hold-and-win",
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-64-64.jpg",
      alt: "Hot Triple Sevens Hold and Win"
    },
    {
      href: "/slots/lion-gems-3-pots-hold-and-win",
      src: "https://cool-casino.s3.amazonaws.com/frontend/source-65-65.jpg",
      alt: "Lion Gems 3 Pots: Hold and Win"
    }
  ]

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
                <Button className="px-8 py-4 text-lg rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-300">
                  Slots
                </Button>
              </Link>
              <Link href="/slots/new">
                <Button variant="outline" className="px-8 py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                  New Games
                </Button>
              </Link>
              <Link href="/slots/top">
                <Button variant="outline" className="px-8 py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
                  Top Games
                </Button>
              </Link>
              <Link href="/slots/epic-wins">
                <Button variant="outline" className="px-8 py-4 text-lg rounded-xl border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300">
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
