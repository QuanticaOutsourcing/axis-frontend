"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { useAuth } from "@/lib/auth-context"

export function HeroSection() {
  const { isAuthenticated } = useAuth()
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.15
      }
    }
  }

  const textVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  }

  const gradientTextVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  }

  const buttonVariants = {
    hidden: { opacity: 0, scale: 0.5, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.68, -0.55, 0.265, 1.55],
        bounce: 0.4
      }
    },
    hover: {
      scale: 1.05,
      y: -2,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    },
    tap: {
      scale: 0.95,
      y: 1,
      transition: {
        duration: 0.1
      }
    }
  }

  const imageVariants = {
    hidden: { opacity: 0, x: 50, rotate: -5 },
    visible: {
      opacity: 1,
      x: 0,
      rotate: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    },
    hover: {
      y: -10,
      rotate: 2,
      transition: {
        duration: 0.2,
        ease: "easeInOut"
      }
    }
  }

  const floatingImageVariants = {
    animate: {
      y: [0, -8, 0],
      rotate: [0, 1, -1, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  }

  const backgroundVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  }


  return (
    <section className="relative overflow-hidden -mt-3">
      {/* Gradient Border */}
      <div className="absolute inset-3 max-w-[1300px] mx-auto bottom-0 rounded-4xl ring-1 ring-black/5 ring-inset bg-gradient-to-br from-black from-10% via-[#1a0a1a] via-25% via-[#2d1a2d] via-40% via-[#3d1a3d] via-55% via-[#4d1a4d] via-70% via-[#5d2a5d] via-85% to-primary sm:bg-gradient-to-br"></div>
      
      <motion.div 
        className="absolute inset-0"
        animate={{
          background: [
            "linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--primary)/0.1) 50%, hsl(var(--background)) 100%)",
            "linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--primary)/0.15) 50%, hsl(var(--background)) 100%)",
            "linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--primary)/0.1) 50%, hsl(var(--background)) 100%)"
          ]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      {/* Animated Background Pattern */}
      <motion.div 
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.1),transparent_50%)]"
        variants={backgroundVariants}
        initial="hidden"
        animate="visible"
      />
      
      <div className="relative container mx-auto px-6 py-12 xl:py-12">
        <div className="max-w-6xl mx-auto">
          <motion.div 
            className="grid lg:grid-cols-2 gap-0 md:gap-12 items-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Left Column - Text Content */}
            <motion.div className="text-center lg:text-left" variants={textVariants}>
              {/* Main Headline */}
              <div className="mb-12">
                <motion.h1 
                  className="text-5xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-2 tracking-tight leading-tight uppercase"
                  variants={textVariants}
                >
                  GET YOUR
                  <br />
                  <motion.span 
                    className="text-6xl md:text-6xl lg:text-7xl bg-gradient-to-r from-primary to-pink-600 bg-clip-text text-transparent"
                    variants={gradientTextVariants}
                    whileHover={{ 
                      scale: 1.15,
                      y: -8,
                      transition: { 
                        duration: 0.2,
                        ease: [0.68, -0.55, 0.265, 1.55]
                      }
                    }}
                    animate={{
                      scale: [1, 1.05, 1],
                      y: [0, -2, 0],
                      rotateX: [0, 5, 0],
                      filter: [
                        "brightness(1) contrast(1)",
                        "brightness(1.2) contrast(1.1)",
                        "brightness(1) contrast(1)"
                      ],
                      transition: {
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        times: [0, 0.5, 1]
                      }
                    }}
                  >
                    200%+ EXTRA
                  </motion.span>
                  <br />
                  <span className="text-5xl md:text-5xl lg:text-6xl font-display font-bold text-white tracking-tight">GOLD COINS</span>
                </motion.h1>
                
                <motion.p 
                  className="text-lg text-white/90 mx-auto lg:mx-0 mb-12 leading-relaxed font-sans max-w-lg"
                  variants={textVariants}
                >
                  Join Cool Casino today to claim your exclusive Welcome Bundle!
                </motion.p>
              </div>
              
              {/* CTA Buttons */}
              <motion.div className="space-y-8" variants={buttonVariants}>
                {isAuthenticated ? (
                  <Link href="/home">
                    <motion.div
                      variants={buttonVariants}
                      whileHover="hover"
                      whileTap="tap"
                    >
                      <Button 
                        size="lg" 
                        className="bg-primary-gradient hover:opacity-90 text-primary-foreground dark:text-foreground font-display font-semibold py-6 px-12 text-xl rounded-xl shadow-2xl hover:shadow-primary/25 transition-all duration-300 border-0 cursor-pointer"
                      >
                        Play Now
                      </Button>
                    </motion.div>
                  </Link>
                ) : (
                  <>
                    <Link href="/register">
                      <motion.div
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button 
                          size="lg" 
                          className="bg-primary-gradient hover:opacity-90 text-primary-foreground dark:text-foreground font-display font-semibold py-6 px-12 text-xl rounded-xl shadow-2xl hover:shadow-primary/25 transition-all duration-300 border-0 cursor-pointer"
                        >
                          Join. Spin. Win.
                        </Button>
                      </motion.div>
                    </Link>
                    
                    <motion.div 
                      className="text-muted-foreground pt-4"
                      variants={textVariants}
                    >
                      <Link href="/login" className="hover:text-primary transition-colors text-sm font-sans">
                        Already got an account?{" "}
                        <span className="text-primary font-semibold">Log in →</span>
                      </Link>
                    </motion.div>
                  </>
                )}
              </motion.div>
            </motion.div>

            {/* Right Column - Image */}
            <motion.div 
              className="flex justify-center lg:justify-end"
              variants={imageVariants}
            >
              <Link href="/register" className="block group">
                <motion.div 
                  className="relative max-w-[474px]"
                  variants={imageVariants}
                  whileHover="hover"
                  animate="animate"
                >
                  <motion.img 
                    src="https://cool-casino.s3.amazonaws.com/frontend/source-45-45-45.png"
                    alt="Social Casino Online"
                    className="w-full h-auto object-contain drop-shadow-2xl"
                    variants={floatingImageVariants}
                    animate="animate"
                  />
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}