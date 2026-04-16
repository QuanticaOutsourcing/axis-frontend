import type { Metadata } from "next"
import PageHeaderSimple from "@/app/(shared)/components/PageHeaderSimple"
import PromotionsSEO from "@/components/promotions-seo"
import PromotionsClient from "./promotions-client"

export const metadata: Metadata = {
  title: "Promotions - Cool Casino",
  description: "Discover our latest promotions and bonus offers.",
}

export const dynamic = 'force-dynamic'

export default function PromotionsPage() {
  return (
    <div className="space-y-6">
      <PageHeaderSimple
        title="Promotions"
        breadcrumbs={[{ label: "Promotions" }]}
      />

      <PromotionsClient />

      <PromotionsSEO />
    </div>
  )
}
