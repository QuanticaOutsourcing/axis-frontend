import { Metadata } from "next"
import { CustomPageClientContent } from "@/components/custom-page-client-content"

// Force dynamic rendering for custom pages
export const dynamic = 'force-dynamic'

interface CustomPageProps {
  params: Promise<{
    slug: string[]
  }>
}

/**
 * Generate metadata for SEO
 * For now, using basic metadata. Can be enhanced later with CustomPagesApi
 */
export async function generateMetadata({ params }: CustomPageProps): Promise<Metadata> {
  const { slug } = await params
  const fullPath = slug.join('/')
  
  // Create a readable title from the slug
  const title = slug
    .map(s => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' '))
    .join(' - ')

  return {
    title: title,
    description: `Explore ${title.toLowerCase()} games and more.`,
  }
}

/**
 * Catch-all route for custom pages
 * Handles dynamic routes like /slots, /table-games, /promotions/winter-sale, etc.
 */
export default async function CustomPage({ params }: CustomPageProps) {
  const { slug } = await params
  
  // Reconstruct full path from slug array
  const fullPath = slug.join('/')

  return (
    <section className="pb-4 md:pb-8">
      {/* Hero would go here if enabled */}
      {/* <DynamicHeroServer templateData={heroTemplateData} /> */}

      {/* Page content - lobby items fetched client-side */}
      <CustomPageClientContent
        currentPath={fullPath}
        hasCustomHero={false}
      />
    </section>
  )
}
