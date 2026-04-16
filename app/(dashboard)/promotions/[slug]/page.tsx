import { notFound } from "next/navigation"
import { PromotionContent } from "@/components/promotion-content"
import { PromotionService } from "@/lib/services/promotion-service"

export const dynamic = 'force-dynamic'

interface PromotionPageProps {
  params: {
    slug: string
  }
}

export default async function PromotionPage({ params }: PromotionPageProps) {
  const promotionData = await PromotionService.getPromotionById(params.slug)

  if (!promotionData) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PromotionContent data={promotionData} />
    </div>
  )
}
