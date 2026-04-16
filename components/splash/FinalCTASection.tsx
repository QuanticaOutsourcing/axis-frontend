"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

export function FinalCTASection() {
  const { isAuthenticated } = useAuth()
  
  return (
    <section className="py-12 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)]" />
      
      {/* Left Character */}
      <div className="absolute left-0 -bottom-[280px] hidden lg:block">
        <img 
          src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F5a3aa19a086346d49fec03f75acd85f3"
          alt="Character"
          className="w-96 h-auto opacity-80"
        />
      </div>
      
      {/* Right Character */}
      <div className="absolute right-0 bottom-0 hidden lg:block">
        <img 
          src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F3393717dc47a4036a2205b5604a20b7a"
          alt="Character"
          className="w-80 h-auto opacity-80 scale-x-[-1]"
        />
      </div>
      
      <div className="relative container mx-auto px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl tracking-tight font-display md:text-5xl font-bold text-white mb-4 leading-tight">
            Ready to{" "}
            <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
              Start Playing?
            </span>
          </h2>
          
          <p className="text-xl md:text-xl max-w-xl text-white/70 mb-12 max-w-2xl mx-auto leading-normal">
            {isAuthenticated 
              ? "Continue your gaming adventure and win big!"
              : "Join millions of players and experience the best social casino gaming"
            }
          </p>
          
          <div className="space-y-6">
            {isAuthenticated ? (
              <Link href="/home">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-6 px-12 text-xl rounded-2xl shadow-2xl hover:shadow-pink-500/25 transition-all duration-300 transform hover:scale-105 border-0 cursor-pointer"
                >
                  Play Now
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/register">
                  <Button 
                    size="lg" 
                    className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-6 px-12 text-xl rounded-2xl shadow-2xl hover:shadow-pink-500/25 transition-all duration-300 transform hover:scale-105 border-0 cursor-pointer"
                  >
                    Get Started Free
                  </Button>
                </Link>
                
                <div className="text-white/60 mt-2">
                  <Link href="/login" className="hover:text-pink-400 transition-colors text-sm">
                    Already have an account?{" "}
                    <span className="text-pink-400 font-semibold">Sign in →</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
