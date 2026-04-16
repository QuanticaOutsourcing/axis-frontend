"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Key, Sparkles, Ban, Ticket, Banknote, Loader2 } from "lucide-react"
import Image from "next/image"
import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { StorePaymentDialog } from "@/components/store-payment-dialog"
import { 
  CoinPackagesApi, 
  PackageWithBestOfferDto
} from "corebridge"

// Card style constant for special offers
const STRONG_ACCENT = 'Strong_accent'
import { useAuth } from "@/lib/auth-context"

const tickerItems = [
  {
    icon: Key,
    text: ["Get Golden Key to unlock", "exclusive games for 7 days"],
  },
  {
    icon: Ticket,
    text: ["Exclusive", "Slots games"],
  },
  {
    icon: Ban,
    text: ["All ads removed", "with any purchase"],
  },
  {
    icon: Ticket,
    text: ["Exclusive", "Scratchcard games"],
  },
  {
    icon: Sparkles,
    text: ["Get more", "VIP Points"],
  },
]

// Calculate final price after discount
const calculateFinalPrice = (pack: PackageWithBestOfferDto): number => {
  const originalAmount = Number(pack.package.amount)

  if (!pack.bestOffer) {
    return originalAmount
  }

  const discount = Number(pack.bestOffer.discount) || 0

  if (pack.bestOffer.is_percentage_discount) {
    return originalAmount * (100 - discount) / 100
  }

  return Math.max(0, originalAmount - discount)
}

// Format price for display
const formatPrice = (price: number): string => {
  return price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// Format coins for display
const formatCoins = (amount: number): string => {
  return amount.toLocaleString('en-US')
}

export default function StorePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState<PackageWithBestOfferDto | null>(null)
  const [packages, setPackages] = useState<PackageWithBestOfferDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { isAuthenticated } = useAuth()

  // Fetch packages from API
  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await CoinPackagesApi.getPackagesWithBestOffers()
        const allPackages = response.packages || []
        
        console.log('[StorePage] Loaded packages:', allPackages)
        console.log('[StorePage] Strong_accent packages:', allPackages.filter(p => p.bestOffer?.card_style === STRONG_ACCENT))

        // Sort: Strong_accent first, then by price
        const sorted = allPackages.sort((a, b) => {
          const aIsStrong = a.bestOffer?.card_style === STRONG_ACCENT
          const bIsStrong = b.bestOffer?.card_style === STRONG_ACCENT

          if (aIsStrong && !bIsStrong) return -1
          if (!aIsStrong && bIsStrong) return 1

          return calculateFinalPrice(a) - calculateFinalPrice(b)
        })

        setPackages(sorted)
      } catch (err) {
        console.error('Failed to load packages:', err)
        setError('Failed to load coin packages. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchPackages()
  }, [])

  // Separate special offers (Strong_accent) from regular packages
  const { specialOffers, regularPackages } = useMemo(() => {
    const special = packages.filter(p => p.bestOffer?.card_style === STRONG_ACCENT)
    const regular = packages.filter(p => p.bestOffer?.card_style !== STRONG_ACCENT)
    return { specialOffers: special, regularPackages: regular }
  }, [packages])

  const handleBuyClick = (pkg: PackageWithBestOfferDto) => {
    setSelectedPackage(pkg)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1
      }
    }
  }

  const titleVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as const }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as const }
    }
  }

  const floatingVariants = {
    animate: {
      y: [0, -10, 0],
      rotate: [0, 2, -2, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  }

  if (loading) {
    return (
      <div className="relative overflow-hidden min-h-screen -mx-6 px-6 -mb-26 pb-20 flex items-center justify-center" style={{ background: 'linear-gradient(-135deg, #ffb300 4.17%, #f57c00 96.87%)' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-white" />
          <p className="text-white text-lg">Loading packages...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="relative overflow-hidden min-h-screen -mx-6 px-6 -mb-26 pb-20 flex items-center justify-center" style={{ background: 'linear-gradient(-135deg, #ffb300 4.17%, #f57c00 96.87%)' }}>
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-white text-lg">{error}</p>
          <Button onClick={() => window.location.reload()} variant="secondary">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden min-h-screen -mx-6 px-6 -mb-26 pb-20" style={{ background: 'linear-gradient(-135deg, #ffb300 4.17%, #f57c00 96.87%)' }}>
      {/* Animated Background */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.08),transparent_50%)]"
        animate={{
          background: [
            "radial-gradient(circle at 50% 50%, hsl(var(--primary)/0.08), transparent 50%)",
            "radial-gradient(circle at 60% 40%, hsl(var(--primary)/0.12), transparent 50%)",
            "radial-gradient(circle at 40% 60%, hsl(var(--primary)/0.08), transparent 50%)",
            "radial-gradient(circle at 50% 50%, hsl(var(--primary)/0.08), transparent 50%)"
          ]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="container relative mx-auto px-0 md:px-4 py-8 max-w-5xl z-10">
        <motion.h1
          className="text-4xl lg:text-5xl font-display tracking-tight font-bold mb-6 relative z-10 text-center md:text-left text-white"
          style={{
            textShadow: '1px 1px 1px rgba(0,0,0,0.3)'
          }}
          variants={titleVariants}
          initial="hidden"
          animate="visible"
        >
          Buy a Gold Coin package!
        </motion.h1>

        {/* Animated Ticker */}
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-50/50 via-yellow-50/50 to-amber-50/50 dark:from-amber-950/20 dark:via-yellow-950/20 dark:to-amber-950/20 border border-amber-200/50 dark:border-amber-800/50 rounded-lg mb-6 py-3">
          <div className="flex animate-scroll">
            {[...tickerItems, ...tickerItems].map((item, index) => {
              const Icon = item.icon
              return (
                <div key={index} className="flex items-center gap-2 px-4 min-w-[220px]">
                  <Icon className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="text-xs leading-tight">
                    {item.text.map((line, i) => (
                      <p key={i} className="leading-tight">{line}</p>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Disclaimer Text */}
        <p 
          className="text-md text-white -mt-2 text-center"
          style={{
            textShadow: '0.5px 0.5px 1px rgba(0,0,0,0.2)'
          }}
        >
          It´s always FREE to play our Sweepstakes Coins games. No purchase necessary!{" "}
          <a href="/sweepstakes-rules" className="underline hover:text-white text-white/90 font-bold">
            Sweepstakes rules
          </a>{" "}
          and the{" "}
          <a href="/terms-of-use" className="underline hover:text-white text-white/90 font-bold">
            Terms of Use
          </a>{" "}
          apply.
        </p>

        {/* Special Offers (Strong_accent packages) */}
        {specialOffers.length > 0 && (
          <div className="mb-12 mt-20 relative">
            {/* Decorative Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-pink-500/20 to-primary/10 dark:from-primary/15 dark:via-pink-500/25 dark:to-primary/15 rounded-3xl blur-[60px] -z-10"></div>
            <motion.div
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.25),transparent_65%)] rounded-3xl -z-10"
              animate={{
                scale: [1, 1.05, 1],
                opacity: [0.6, 0.8, 0.6],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            <div className="flex items-center gap-4 mb-6 relative z-10">
              <h2 
                className="text-2xl font-bold tracking-tight text-center w-full md:w-fit md:text-left font-display text-white"
                style={{
                  textShadow: '1px 1px 1px rgba(0,0,0,0.3)'
                }}
              >
                Special Offers
              </h2>
              <div className="flex-1 hidden md:block h-px bg-white/20"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 rounded-lg p-4 gap-12 md:gap-6 relative z-10">
              {specialOffers.slice(0, 3).map((pack, index) => (
                <SpecialOfferCard 
                  key={pack.package.id} 
                  pack={pack} 
                  index={index}
                  onBuyClick={handleBuyClick}
                  floatingVariants={floatingVariants}
                />
              ))}
            </div>
          </div>
        )}

        {/* Gold Coins Packages */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div
            className="flex items-center mt-20 md:mt-4 gap-4 mb-6"
            variants={titleVariants}
          >
            <h2 
              className="text-2xl font-bold tracking-tight text-center w-full md:w-fit md:text-left font-display text-white"
              style={{
                textShadow: '1px 1px 1px rgba(0,0,0,0.3)'
              }}
            >
              Gold Coins Packages
            </h2>
            <div className="flex-1 hidden md:block h-px bg-white/20"></div>
          </motion.div>

          <div className="space-y-6 sm:space-y-3.5 relative">
            {regularPackages.map((pack, index) => (
              <motion.div
                key={pack.package.id}
                variants={cardVariants}
                whileHover={{
                  scale: 1.01,
                  x: 5,
                  transition: { duration: 0.2 }
                }}
              >
                <RegularPackageCard pack={pack} onBuyClick={handleBuyClick} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* SEO Content Section */}
        <motion.section
          className="mt-16 max-w-none"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.h1 
            variants={titleVariants} 
            className="text-3xl font-bold tracking-tight font-display mb-4 text-white"
          >
            Cool Casino Store - Get Gold Coins Here
          </motion.h1>

          <motion.div variants={cardVariants} className="mb-6">
            <p className="text-base mb-4 text-white">
              <strong>Welcome to the Cool Casino Store</strong>! Here you can buy Gold Coins to play your favorite casino games.
            </p>
            <p className="text-base text-white">
              Find out what else you get when you purchase Cool Casino Gold Coins, as we also answer some frequently asked questions.
            </p>
          </motion.div>

          <motion.h2 
            variants={titleVariants} 
            className="text-2xl font-bold tracking-tight font-display mb-4 mt-8 text-white"
          >
            Enjoy Free Purchase Benefits
          </motion.h2>

          <motion.div variants={cardVariants} className="mb-6">
            <p className="text-base mb-4 text-white">By purchasing Gold Coins at Cool Casino, you&apos;ll unlock many benefits. Here are just a few:</p>
            <ul className="list-disc pl-6 space-y-2 text-white">
              <li>
                <strong>No Ads:</strong> With Gold Coins, you can play slots or table games without interruption.
              </li>
              <li>
                <strong>Unlock Exclusive Games:</strong> Get the Cool Casino Golden Key to unlock exclusive slot games and scratch cards with every purchase and you can play our entire collection for 7 days.
              </li>
              <li>
                <strong>Earn more VIP points:</strong> That&apos;s right. With every purchase, you can earn up to 1,800 VIP points. The higher your VIP status, the more exclusive rewards and gifts you get. Who wouldn&apos;t want a random voucher at their favorite takeout, or more special Gold Coins offers?!
              </li>
            </ul>
          </motion.div>

          <motion.h2 
            variants={titleVariants} 
            className="text-2xl font-bold tracking-tight font-display mb-4 mt-8 text-white"
          >
            FAQs
          </motion.h2>

          <motion.div variants={cardVariants} className="space-y-6">
            <div>
              <h3 className="text-xl font-bold tracking-tight mb-2 text-white">
                Are Cool Casino Gold Coins worth anything?
              </h3>
              <p className="text-base text-white">No. There is no monetary value to Gold Coins at Cool Casino.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight mb-2 text-white">
                Can you redeem Gold Coins on Cool Casino?
              </h3>
              <p className="text-base text-white">
                No, Gold Coins don&apos;t hold any value and therefore you cannot redeem them. You can only use Gold Coins to play games and enjoy other purchase free benefits.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight mb-2 text-white">
                What can you do with Gold Coins on Cool Casino?
              </h3>
              <p className="text-base text-white">You can use Gold Coins to play games for fun and entertainment purposes only.</p>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight mb-2 text-white">
                How do I get free Cool Casino Coins?
              </h3>
              <p className="text-base mb-4 text-white">There are a number of ways you can get free coins at Cool Casino, including:</p>
              <ul className="list-disc pl-6 space-y-2 text-white">
                <li>
                  <strong>Sign Up Offer:</strong> When you sign up with Cool Casino, you get 5,000 free Gold Coins.
                </li>
                <li>
                  <strong>Daily Login Offer:</strong> When you log in to your Cool Casino account every 24 hours you get free Gold Coins based on your login streak.
                </li>
                <li>
                  <strong>Email Offers:</strong> Keep an eye on your inbox as we regularly send marketing offers.
                </li>
                <li>
                  <strong>Social Media Promotions:</strong> Our Facebook, Twitter, Instagram and TikTok accounts always run exciting contests and some free offers, so be sure to follow them.
                </li>
              </ul>
            </div>
          </motion.div>
        </motion.section>

        <style jsx>{`
          @keyframes scroll {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }
          .animate-scroll {
            animation: scroll 15s linear infinite;
          }
          .animate-scroll:hover {
            animation-play-state: paused;
          }
        `}</style>
      </div>

      {/* Payment Modal */}
      <StorePaymentDialog
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        selectedPackage={selectedPackage ? {
          title: selectedPackage.bestOffer?.top_badges?.[0]?.TEXT || selectedPackage.package.name,
          badge: selectedPackage.bestOffer?.top_badges?.[0]?.TEXT,
          goldCoins: `${formatCoins(selectedPackage.package.gc)} Gold Coins`,
          vipPoints: 0,
          sweepsCoins: selectedPackage.package.sc > 0 ? `${formatCoins(selectedPackage.package.sc)} Sweeps Coins` : null,
          price: `$${formatPrice(calculateFinalPrice(selectedPackage))}`,
          coinPackageId: selectedPackage.package.id,
          isOffer: !!selectedPackage.bestOffer,
        } : null}
      />
    </div>
  )
}

// Special Offer Card Component
function SpecialOfferCard({ 
  pack, 
  index, 
  onBuyClick,
  floatingVariants 
}: { 
  pack: PackageWithBestOfferDto
  index: number
  onBuyClick: (pack: PackageWithBestOfferDto) => void
  floatingVariants: any
}) {
  const finalPrice = calculateFinalPrice(pack)
  const hasDiscount = pack.bestOffer && Number(pack.bestOffer.discount) > 0
  const topBadge = pack.bestOffer?.top_badges?.[0]

  return (
    <div className="relative z-10 w-full border border-2 rounded-xl border-green-500">
      {/* Floating 777 behind the middle card */}
      {index === 1 && (
        <motion.div
          className="absolute -top-32 left-1/2 -translate-x-1/2 -z-10 hidden lg:block pointer-events-none"
          variants={floatingVariants}
          animate="animate"
        >
          <img
            src="https://cool-casino.s3.amazonaws.com/frontend/source-45-45-45.png"
            alt=""
            className="w-[400px] max-w-[240px] h-auto object-contain"
          />
        </motion.div>
      )}
      <Card
        className="relative pt-0 pb-0 overflow-hidden border-none h-full z-10 cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => onBuyClick(pack)}
      >
        {/* Header */}
        <div className="text-white text-center py-2" style={{ background: 'linear-gradient(-135deg, #1bee02 0.56%, #00ad45)' }}>
          <h4 className="text-sm font-bold tracking-tight font-display">{pack.package.name}</h4>
        </div>

        {/* Badge SVG */}
        {topBadge && (
          <div className="absolute -top-[2px] left-4 z-10">
            <div className="relative">
              <svg width="66" height="55" viewBox="0 0 66 55" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.92725 4.66659C5.92725 2.75979 3.79673 1.22375 2.73148 0.694089L62.812 0.694092C60.7667 1.75342 59.8293 3.60726 59.6162 4.40175L59.6162 54.72L33.4109 45.5611L5.92725 54.72L5.92725 4.66659Z" fill="url(#gradient)" />
                <defs>
                  <linearGradient id="gradient" x1="62.812" y1="54.72" x2="54.3724" y2="-6.43281" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1BEE02" />
                    <stop offset="1" stopColor="#00AD45" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute top-2 left-1/2 -translate-x-1/2 text-white text-[10px] font-bold text-center w-full px-1 leading-tight">
                {topBadge.TEXT}
              </span>
            </div>
          </div>
        )}

        <CardContent className="-mt-10 pb-4 space-y-4">
          {/* Coins */}
          <div className="flex flex-col items-center mt-2 gap-2 w-full">
            <Image src="https://cool-casino.s3.amazonaws.com/frontend/coins-v2-46-46-46.png" alt="Gold Coins" width={48} height={48} className="shrink-0" />
            <div className="w-full">
              <p className="text-lg font-bold tracking-tight font-display leading-tight text-center">
                {formatCoins(pack.package.gc)} Gold Coins
              </p>
              {pack.bestOffer?.gc_additional_text && (
                <p className="text-xs text-center text-muted-foreground">
                  {pack.bestOffer.gc_additional_text.normal_text} {pack.bestOffer.gc_additional_text.accent_text}
                </p>
              )}
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-2 flex flex-col items-center">
            <p className="text-xs font-semibold bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent mb-2 uppercase">Free Purchase Benefits</p>

            <div className="flex items-center gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="font-medium">VIP Points</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Key className="h-4 w-4 text-yellow-500" />
              <span className="font-medium">Golden Key</span>
            </div>

            {pack.package.sc > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <Banknote className="h-4 w-4 text-green-500" />
                <span className="font-medium">
                  <span className="font-bold">{formatCoins(pack.package.sc)}</span>
                  <span className="hidden sm:inline"> Sweeps Coins</span>
                  <span className="sm:hidden"> SC</span>
                </span>
              </div>
            )}
          </div>

          {/* Price Button */}
          <Button
            onClick={() => onBuyClick(pack)}
            className="w-full tracking-tight font-display font-bold text-base h-10 cursor-pointer"
          >
            {hasDiscount && (
              <span className="line-through opacity-60 mr-2 text-sm">
                ${formatPrice(Number(pack.package.amount))}
              </span>
            )}
            ${formatPrice(finalPrice)}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Regular Package Card Component
function RegularPackageCard({ 
  pack, 
  onBuyClick 
}: { 
  pack: PackageWithBestOfferDto
  onBuyClick: (pack: PackageWithBestOfferDto) => void
}) {
  const finalPrice = calculateFinalPrice(pack)
  const hasDiscount = pack.bestOffer && Number(pack.bestOffer.discount) > 0

  return (
    <Card
      className="border py-0 relative shadow-none cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => onBuyClick(pack)}
    >
      <CardContent className="p-3 md:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 md:gap-6 xl:gap-12">
          {/* Coins Column */}
          <div className="flex items-center gap-3 shrink-0">
            <Image 
              src="https://cool-casino.s3.amazonaws.com/frontend/coin1-47-47-47.png" 
              alt="Gold Coins" 
              width={42} 
              height={42} 
              className="shrink-0" 
            />
            <div>
              <p className="text-base font-bold tracking-tight font-display leading-tight">
                {formatCoins(pack.package.gc)} Gold Coins
              </p>
              {pack.bestOffer?.gc_additional_text && (
                <p className="text-[10px] text-muted-foreground leading-tight">
                  {pack.bestOffer.gc_additional_text.normal_text} {pack.bestOffer.gc_additional_text.accent_text}
                </p>
              )}
            </div>
          </div>

          {/* Benefits Column */}
          <div className="flex-1 sm:min-w-[280px] lg:min-w-[320px]">
            <div className="mb-2 sm:mb-0 sm:absolute sm:-top-[6px] sm:left-0 sm:relative">
              <div className="md:bg-gradient-to-r md:from-amber-500 md:to-yellow-500 md:dark:from-amber-600 md:dark:to-yellow-600 rounded-md md:shadow-sm px-2.5 py-0.5 inline-block sm:inline-block">
                <p className="text-[10px] font-bold tracking-tight uppercase md:text-white text-muted-foreground whitespace-nowrap">Free Purchase Benefits</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:pt-0">
              <div className="flex items-center gap-1.5 text-xs bg-muted/50 rounded-lg px-2 py-1">
                <Sparkles className="h-3 w-3 text-primary" />
                <span className="text-muted-foreground">VIP Points</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs bg-muted/50 rounded-lg px-2 py-1">
                <Key className="h-3 w-3 text-yellow-500" />
                <span>Golden Key</span>
              </div>

              {pack.package.sc > 0 && (
                <div className="flex items-center gap-1.5 text-xs bg-muted/50 rounded-lg px-2 py-1">
                  <Banknote className="h-3 w-3 text-green-500" />
                  <span className="font-bold">{formatCoins(pack.package.sc)}</span>
                  <span className="hidden sm:inline"> Sweeps Coins</span>
                  <span className="sm:hidden"> SC</span>
                </div>
              )}
            </div>
          </div>

          {/* Price Button */}
          <Button
            onClick={(e) => {
              e.stopPropagation()
              onBuyClick(pack)
            }}
            className="font-bold text-base h-8 mb-0 px-5 w-full sm:w-auto sm:min-w-[100px] tracking-tight font-display inline-flex items-center justify-center leading-[0] cursor-pointer"
          >
            <span className="leading-[0] pb-0 mb-0 leading-none">
              {hasDiscount && (
                <span className="line-through opacity-60 mr-1 text-xs">
                  ${formatPrice(Number(pack.package.amount))}
                </span>
              )}
              ${formatPrice(finalPrice)}
            </span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
