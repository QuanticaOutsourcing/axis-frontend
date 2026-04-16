"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { 
  Trophy, 
  Gift, 
  Zap, 
  Shield, 
  Users, 
  Star,
  Gamepad2,
  Coins,
  Sparkles,
  Crown
} from "lucide-react"

export function MainContentSection() {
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

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  }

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

  const slideUpStaggeredVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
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

  const features = [
    {
      icon: Gamepad2,
      title: "1000+ Games",
      description: "Largest variety of casino-style games from top providers"
    },
    {
      icon: Coins,
      title: "Daily Rewards",
      description: "Earn free coins every day just for playing"
    },
    {
      icon: Trophy,
      title: "Real Prizes",
      description: "Win actual prizes and rewards, no purchase necessary"
    },
    {
      icon: Shield,
      title: "100% Free",
      description: "Always free to play with no hidden costs"
    }
  ]

  const stats = [
    { number: "1M+", label: "Active Players" },
    { number: "1000+", label: "Games Available" },
    { number: "50+", label: "Game Providers" },
    { number: "24/7", label: "Support" }
  ]

  return (
    <div className="">
      {/* Hero Section */}
      <section className="py-10 pb-4 ">
        <div className="container mx-auto px-6">
          <motion.div 
            className="max-w-6xl mx-auto text-center"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.div variants={itemVariants} className="mb-0">
              <div className="inline-flex items-center font-display gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <Sparkles className="w-4 h-4" />
                #1 Social Casino
              </div>
            </motion.div>
            
            <motion.h2 
              variants={itemVariants}
              className="text-4xl md:text-4xl font-bold font-display text-foreground mb-3 leading-tight"
            >
              Cool Casino: #1 for Social Casino Gaming <br/> with Daily Coin Rewards
            </motion.h2>
            
            <motion.h3 
              variants={itemVariants}
              className="text-xl md:text-xl text-foreground/70 mb-4 max-w-3xl mx-auto leading-relaxed"
            >
              Over 1000 Free{" "}
              <span className="text-primary font-semibold">casino-style</span>{" "}
              games: The Largest Variety of Them All
            </motion.h3>
          </motion.div>
        </div>
      </section>

    </div>
  )
}