"use client"

import { motion } from "framer-motion"

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "P.J. Johnson",
      text: "Once you start playing it's hard to stop. So, if you're looking to have some fun with slots then Cool Casino is the place.",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F1025d94d429e42d5b696281005ed8f7f?format=webp&width=90",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    },
    {
      name: "Larry W.",
      text: "Always relaxing to play with Cool Casino, and I always have a good time! Thanks for the huge wins as well!",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F7342bb401bbf4a4d92f64e5ed2cbb2a9?format=webp&width=85",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    },
    {
      name: "Threed P.",
      text: "Cool Casino is one of my favorite places to play hands down! Very good selection of games, and great support team. Thanks Cool Casino, cheers!",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Ff2e45674bb254cebbefeeba1232ce5b0?format=webp&width=85",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    },
    {
      name: "Ammie A.",
      text: "Lots of fun games to play and the support people are great and helpful.",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F17c3d9ba48074d98bbc8f10eeabf7386?format=webp&width=90",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    },
    {
      name: "Tee S.",
      text: "I am very happy and entertained by the variety of games! Future lifetime player here! Keep up the good work folks!",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F6d447d05313244e993b5b772dd0bd1e7?format=webp&width=85",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    },
    {
      name: "Mike Z.",
      text: "Plenty of great games, plenty of Jackpot games, friendly customer service. Cool Casino is one class act, keep up the great work!",
      avatar: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F5e4c125cbea44be8a006101c827ac9c1?format=webp&width=85",
      star: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F334a5fcde91e4f38b25bf465f6922266?format=webp&width=35",
      recommend: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F47ef84d2b7b84220b3cc786238cb0d18?format=webp&width=86"
    }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  }

  return (
    <section className="py-24 bg-muted">
      <div className="container mx-auto px-6">
        <motion.div 
          className="max-w-6xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl md:text-4xl font-bold text-center font-display tracking-tight text-foreground mb-4">
              Testimonials: What Our Community Says About Us{" "}
              <span className="text-primary">matters!</span>
            </h2>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div 
                key={index} 
                variants={itemVariants}
                className="bg-card p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-border"
              >
                <div className="flex items-start mb-4">
                  <div className="flex-shrink-0 mr-3">
                    <img 
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  </div>
                  <div className="flex-shrink-0">
                    <img 
                      src={testimonial.star}
                      alt="Star rating"
                      className="w-6 h-6"
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="font-bold text-card-foreground text-lg mb-1">{testimonial.name}</h4>
                  <div className="flex items-center mb-2">
                    <img 
                      src={testimonial.recommend}
                      alt="Recommends Cool Casino"
                      className="h-4"
                    />
                  </div>
                </div>
                
                <p className="text-muted-foreground leading-relaxed text-sm">
                  "{testimonial.text}"
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
