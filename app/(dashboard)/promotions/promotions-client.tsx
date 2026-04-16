'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { PromotionService, type PromotionData } from "@/lib/services/promotion-service"
import { PromotionCard } from "@/components/promotions/PromotionCard"
import type { UserPromotionResponseDto } from 'corebridge'

export default function PromotionsClient() {
  const { isAuthenticated } = useAuth()
  const [promotions, setPromotions] = useState<PromotionData[]>([])
  const [userPromotions, setUserPromotions] = useState<UserPromotionResponseDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPromotions() {
      setLoading(true)
      setError(null)
      try {
        const { promotions: promos } = await PromotionService.getAllPromotions()
        setPromotions(promos)

        if (isAuthenticated) {
          const active = await PromotionService.getActiveUserPromotions()
          setUserPromotions(active)
        }
      } catch (err) {
        console.error('[PromotionsClient] Failed to load promotions:', err)
        setError('Failed to load promotions. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchPromotions()
  }, [isAuthenticated])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>{error}</p>
      </div>
    )
  }

  if (promotions.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p>No promotions available at the moment. Check back soon!</p>
      </div>
    )
  }

  const userPromoIds = new Set(userPromotions.map(up => up.promotion))

  return (
    <div className="space-y-8">
      {/* My Active Promotions */}
      {isAuthenticated && userPromotions.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">My Promotions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
            {userPromotions.map((up) => (
              <div key={up.id} className="h-full">
                <Link href={`/promotions/${up.promotion}`} className="h-full block">
                  <Card className="group hover:shadow-lg hover:shadow-primary/10 hover:scale-101 transition-all duration-300 cursor-pointer overflow-hidden pt-0 h-full flex flex-col border-primary/30">
                    {up.promotion_details?.image && (
                      <div className="relative w-full h-48 overflow-hidden">
                        <Image
                          src={up.promotion_details.image}
                          alt={up.promotion_details?.title || 'Promotion'}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      </div>
                    )}
                    <CardHeader className="flex-shrink-0">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">
                          {up.promotion_details?.title || 'Promotion'}
                        </CardTitle>
                        <Badge variant={up.redeemedAt ? "secondary" : "default"}>
                          {up.redeemedAt ? 'Redeemed' : up.acceptedAt ? 'Accepted' : 'New'}
                        </Badge>
                      </div>
                      {up.promotion_details?.excerpt && (
                        <CardDescription className="line-clamp-3">
                          {up.promotion_details.excerpt}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="flex-grow flex flex-col justify-end">
                      {up.expires_at && (
                        <p className="text-xs text-muted-foreground">
                          Expires: {new Date(up.expires_at).toLocaleDateString()}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Promotions */}
      <div className="space-y-4">
        {isAuthenticated && userPromotions.length > 0 && (
          <h2 className="text-xl font-semibold">All Promotions</h2>
        )}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
          {promotions.map((promo) => (
            <PromotionCard
              key={promo.id}
              promotion={promo}
              isClaimed={isAuthenticated && userPromoIds.has(promo.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
