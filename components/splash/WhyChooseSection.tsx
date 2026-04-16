"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { 
  Gamepad2,
  Coins,
  Trophy,
  Shield,
  Users,
  Smartphone
} from "lucide-react"

export function WhyChooseSection() {
  const { isAuthenticated } = useAuth()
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

  const features = [
    {
      icon: Gamepad2,
      title: "Enjoy Social Casino Games at Cool Casino",
      description: "Join Cool Casino and discover hundreds of world-class social casino games. Be part of a social casino with over a million American players and make the most of social casino features such as exciting tournaments and a chance to get on our famous leaderboards."
    },
    {
      icon: Coins,
      title: "Play Slots for Free – No Purchase Necessary",
      description: "Start playing with Cool Casino and get 5,000 free Gold Coins. You can come back for more via regular competitions, daily login bonuses and big giveaways. Claim your gold coins so that you don't run out of fun."
    },
    {
      icon: Shield,
      title: "24/7 Customer Support",
      description: "Our customer service team is ready to help you at any time of the day and get you on your way quickly. More time to enjoy our social games!"
    },
    {
      icon: Trophy,
      title: "Massive Game Selection",
      description: "Over 1,000 world-class social casino games. All can be played for free."
    },
    {
      icon: Users,
      title: "Thriving Gaming Community",
      description: "Join a thriving social casino gaming community of over 1,000,000 players and connect through tournaments & leaderboards!"
    },
    {
      icon: Smartphone,
      title: "Play Anywhere",
      description: "Fully optimized for mobile - enjoy on any device (iOS and Android support)!"
    }
  ]

  return (
    <section className="py-20 bg-black">
      <div className="container mx-auto px-6">
        <motion.div 
          className="max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={scaleInVariants} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl text-white font-bold font-display mb-3">
              Why Choose Cool Casino?
            </h2>
            <p className="text-lg text-white/70 max-w-3xl mx-auto">
              Experience the best in social casino gaming with features designed for maximum fun and rewards
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={scaleInVariants}
                className="text-center p-4 rounded-xl bg-gray-900 border border-gray-600/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg leading-tight font-display font-semibold tracking-tight text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div 
            variants={scaleInVariants}
            className="text-center mt-12"
          >
            <Link href={isAuthenticated ? "/home" : "/register"}>
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-4 px-8 text-lg rounded-xl shadow-2xl hover:shadow-pink-500/25 transition-all duration-300 transform hover:scale-105 border-0 cursor-pointer"
              >
                {isAuthenticated ? "Play Now" : "Join Today - It's Free!"}
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
