import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getProviders, getGamesByProvider, getCategories } from "@/app/actions/games"
import PageHeader from "@/app/(shared)/components/PageHeaderSimple"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import ProviderGameGrid from "@/components/provider-game-grid"
import ProviderCarousel from "@/components/provider-carousel"
import ProviderSeoContent from "@/components/provider-seo-content"

type Props = { params: { provider: string } }

type Provider = {
  id: string
  title: string
  image_url: string
  slug: string
  gameCount?: number
}

export async function generateStaticParams() {
  const providers = await getProviders()
  return providers.map((p: Provider) => ({ provider: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const providers = await getProviders()
  const provider = providers.find((p: Provider) => p.slug === params.provider)
  if (!provider) return {}
  
  // Create title without duplicate "Games" suffix
  const title = provider.title.toLowerCase().endsWith('games') 
    ? provider.title 
    : `${provider.title} Games`
    
  return {
    title: `${title} - Cool Casino`,
    description: `Discover games from ${provider.title}.`,
  }
}

export default async function ProviderPage({ params }: Props) {
  const [providers, categories] = await Promise.all([
    getProviders(),
    getCategories()
  ])
  
  const provider = providers.find((p: Provider) => p.slug === params.provider)
  if (!provider) notFound()

  const { games, provider: providerInfo } = await getGamesByProvider(provider.id, 100)

  // Create title without duplicate "Games" suffix
  const title = providerInfo.title.toLowerCase().endsWith('games') 
    ? providerInfo.title 
    : `${providerInfo.title} Games`

  return (
    <div className="space-y-6">
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="providers" />
      </div>
      <div className="-mt-8 mb-3">
        <PageHeader
          title={''}
          // title={title}
          // description={`Explore the exciting game collection from ${providerInfo.title}.`}
          breadcrumbs={[{ label: "Providers", href: "/providers" }, { label: providerInfo.title }]}
        />
      </div>
      
      <ProviderCarousel 
        providers={providers} 
        activeProviderId={provider.id}
      />
      
      <ProviderGameGrid games={games} />
      
      <ProviderSeoContent providerId={provider.id} />
    </div>
  )
}
