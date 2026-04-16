import Image from "next/image"
import { Gift } from "lucide-react"
import type { PromotionData } from "@/lib/services/promotion-service"
import { PromotionActions } from "@/components/promotions/PromotionActions"
import { PromotionEligibility } from "@/components/promotions/PromotionEligibility"

interface PromotionContentProps {
  data: PromotionData
}

export function PromotionContent({ data }: PromotionContentProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gradient-to-b from-background to-card rounded-lg border overflow-hidden">
        {data.image && (
          <div className="relative w-full h-64 md:h-80">
            <Image
              src={data.image}
              alt={data.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 896px"
            />
          </div>
        )}

        <div className="p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">{data.title}</h1>
            {data.subtitle && (
              <p className="text-xl text-primary mt-1">{data.subtitle}</p>
            )}
            {data.description && (
              <p className="text-lg text-muted-foreground mt-2">{data.description}</p>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4" />
              <span className="capitalize">{data.type} Promotion</span>
            </div>
            {data.endDate && (
              <span>Ends: {new Date(data.endDate).toLocaleDateString()}</span>
            )}
          </div>

          {/* Eligibility check and actions */}
          <PromotionEligibility promotionId={data.id} />
          <PromotionActions
            promotionId={data.id}
            ctaText={data.ctaText || data.redeemButton}
            ctaHref={data.ctaHref}
          />

          {/* Prize info */}
          {(data.currency1Highest || data.currency2Highest) && (
            <div className="p-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
              <h3 className="text-xl font-semibold mb-4 text-center">Prize Pool</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.currency1Highest != null && (
                  <div className="text-center p-4 bg-background/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Gold Coins</p>
                    <p className="font-medium text-lg">{data.currency1Highest.toLocaleString()} GC</p>
                  </div>
                )}
                {data.currency2Highest != null && (
                  <div className="text-center p-4 bg-background/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Sweepstakes Coins</p>
                    <p className="font-medium text-lg">{data.currency2Highest.toLocaleString()} SC</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Terms & Conditions */}
          {data.termsAndConditions && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-center">Terms & Conditions</h3>
              <div className="prose prose-sm max-w-none bg-background/50 p-6 rounded-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {data.termsAndConditions}
              </div>
            </div>
          )}

          {data.description && (
            <div className="space-y-6 pt-8 border-t">
              <h3 className="text-xl font-semibold text-center">About This Promotion</h3>
              <div className="prose prose-sm max-w-none text-center">
                <p className="text-muted-foreground leading-relaxed">{data.description}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
