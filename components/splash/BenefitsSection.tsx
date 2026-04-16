'use client'

import { motion } from 'framer-motion'

export function BenefitsSection() {
  const benefits = [
    {
      image: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fd8dbbf6d06b54cb190ed97e4a801b878",
      title: "No Ads",
      description: "All ads will be removed with any purchase, giving you uninterrupted Gold Coin gameplay"
    },
    {
      image: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F9eaec8df01a84ea6b65cb2b185c57f90",
      title: "Unlock Exclusive Gold Coin Games for 7 days",
      description: "Leap ahead of the competition and unlock all our games when you make a purchase"
    },
    {
      image: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F1a653009f2634019bf45667a6a296877",
      title: "Unlock Exclusive Gold Coin Scratchcards",
      description: "Unlock our incredible scratch-card games for 7 days when you purchase a Gold Coin package."
    }
  ]

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 
              className="text-4xl md:text-4xl font-bold font-display tracking-tight text-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              Additional Benefits on Purchase
            </motion.h2>
            <motion.div 
              className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <p>
                While you can always enjoy free games at Cool Casino social casino, some of our members are taking their gaming experience to another level. Here's the main reasons why you should follow in their footsteps.
              </p>
            </motion.div>
          </div>
          
          <motion.div 
            className="border border-border rounded-2xl p-8 bg-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index} 
                  className="text-center group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.2 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="mb-6 flex justify-center">
                    <motion.div
                      className="w-16 h-16"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <img 
                        src={benefit.image}
                        alt={benefit.title}
                        className="w-full h-full object-contain"
                      />
                    </motion.div>
                  </div>
                  <motion.h3 
                    className="text-xl font-bold font-display tracking-tight text-card-foreground mb-3 leading-tight"
                    whileHover={{ color: "hsl(var(--primary))" }}
                    transition={{ duration: 0.3 }}
                  >
                    {benefit.title}
                  </motion.h3>
                  <p className="text-muted-foreground leading-normal">
                    {benefit.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
