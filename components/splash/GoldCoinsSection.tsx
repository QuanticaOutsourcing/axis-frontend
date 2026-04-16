export function GoldCoinsSection() {
  return (
    <section className="py-24 bg-gradient-to-br from-pink-400 via-pink-600 to-pink-400 relative overflow-hidden">
      {/* Wave Shape Above */}
      <div className="absolute top-0 left-0 w-full overflow-hidden leading-none">
        <svg
          className="relative block w-full h-20"
          data-name="Layer 1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
            fill="currentColor"
            className="text-muted"
          />
        </svg>
      </div>
      
      {/* Background Pattern */}
      {/* <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]" /> */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.1),transparent_50%)]" />
      
      <div className="relative container mx-auto px-6">
        <div className="grid grid-cols-1 max-w-6xl mx-auto lg:grid-cols-2 gap-8 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left max-w-xl mx-auto lg:mx-0 lg:max-w-xl">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-6 leading-tight">
            <span className="text-yellow-500 uppercase text-5xl md:text-5xl" style={{
                textShadow: '-2px -2px 0px rgb(255, 239, 212), 2px -2px 0px rgb(255, 251, 235), -2px 2px 0px rgb(255, 245, 207), 2px 2px 0px rgb(254, 240, 204), -1px -1px 0px rgb(254, 241, 187), 1px -1px 0px rgb(255, 242, 213), -1px 1px 0px rgb(252, 248, 183), 1px 1px 0px rgb(254, 233, 195), 3px 3px 2px rgba(0, 0, 0, 0.8)'
              }}>Virtual Gold Coins</span>
              <br />
              <span className=" text-white">Your Social Casino for Free ✨</span>
            </h2>
            
            <div className="space-y-4 text-white max-w-xl">
              <p className="leading-relaxed">
                Play the latest and greatest casino-style games at Cool Casino with Gold Coins. 
                Win virtual coins and explore more than 1,000 free-to-play titles.
              </p>
              
              <p className="leading-relaxed">
                Feel the thrill of luck everywhere you go with incredible graphics, game engines and wins. 
                Trigger bonus rounds, features and free spins galore! And don't forget to come back for new social games every week - 
                our games are always free to play, so the fun never stops.
              </p>
              
              <div className="mt-8">
                <h3 className="text-xl font-bold uppercase font-display tracking-tight text-white mb-4">✨ Loyalty Points ✨</h3>
                <p className="text-base leading-relaxed mb-4">
                  Enhance your social casino experience at Cool Casino with our generous loyalty points.
                </p>
                <p className="text-base leading-relaxed">
                  You can start reaping the benefits from our Loyalty Rewards program when joining our online social casino, for free. 
                  Get the best deals on our bundles as you keep on playing and take your Cool Casino experience higher!
                </p>
              </div>
            </div>
          </div>
          
          {/* Right Image */}
          <div className="flex justify-center lg:justify-end">
            <img 
              src="/coins.png"
              alt="Gold Coins"
              className="max-w-full h-auto rounded-lg"
              style={{ maxHeight: '700px' }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
