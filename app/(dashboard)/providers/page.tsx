import type { Metadata } from "next"
import Link from "next/link"
import PageHeaderSimple from "@/app/(shared)/components/PageHeaderSimple"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import ProvidersSEO from "@/components/providers-seo"
import ProviderImage from "@/components/provider-image"
import { getCategories, getProviders } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Game Providers - Cool Casino",
  description: "Explore games from our trusted game providers.",
}

export default async function ProvidersPage() {
  const [providers, categories] = await Promise.all([
    getProviders(),
    getCategories()
  ])

  return (
    <div className="space-y-6">
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="providers" />
      </div>
      <div className="-mt-8">
        <PageHeaderSimple
          title="Game Providers"
          breadcrumbs={[{ label: "Providers" }]}
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {providers.map((provider) => (
          <Link key={provider.slug} href={`/providers/${provider.slug}`}>
            <Card className="hover:shadow-sm shadow-none pt-0 transition-shadow cursor-pointer h-full">
              <CardContent className="p-0">
                {/* Image at the top */}
                <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 rounded-t-lg flex items-center justify-center p-6">
                  {provider.image_url ? (
                    <ProviderImage
                      src={provider.image_url}
                      alt={provider.title}
                      title={provider.title}
                    />
                  ) : (
                    <div className="text-4xl font-bold text-muted-foreground opacity-50 flex items-center justify-center">
                      {provider.title.charAt(0)}
                    </div>
                  )}
                </div>
                
                {/* Text content below */}
                <div className="p-4 pb-0 space-y-1">
                  <h3 className="font-semibold text-left text-lg">{provider.title}</h3>
                  <div className="flex text-left space-x-2 text-sm text-muted-foreground">
                    <span className="font-medium">{provider.gameCount || 0}</span>
                    <span>games</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <ProvidersSEO />
    </div>
  )
}
