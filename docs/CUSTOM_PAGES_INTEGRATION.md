# Custom Pages Integration Guide

Questo documento fornisce una guida dettagliata su come funzionano le Custom Pages, il sistema di Display Orders, e come vengono renderizzate le pagine dinamiche.

---

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [Architettura](#architettura)
3. [Custom Pages API](#custom-pages-api)
4. [Display Orders API](#display-orders-api)
5. [Routing e Page Component](#routing-e-page-component)
6. [Client Content Component](#client-content-component)
7. [Lobby Data Hook](#lobby-data-hook)
8. [Prefetch e Caching Strategy](#prefetch-e-caching-strategy)
9. [SEO e Metadata](#seo-e-metadata)
10. [Hero Template](#hero-template)
11. [Flusso Completo](#flusso-completo)
12. [Checklist di Implementazione](#checklist-di-implementazione)

---

## Panoramica del Sistema

Le Custom Pages sono pagine dinamiche configurabili da admin che permettono di creare landing page personalizzate (es: `/slots`, `/table-games`, `/promotions/winter-sale`).

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Custom Pages System                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────┐     ┌─────────────────────┐                        │
│  │   Custom Pages      │     │   Display Orders    │                        │
│  │   (Page Config)     │────▶│   (Content Config)  │                        │
│  └─────────────────────┘     └─────────────────────┘                        │
│           │                            │                                     │
│           │ slug, SEO                  │ sections, games                    │
│           │                            │                                     │
│           ▼                            ▼                                     │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      [...]slug/page.tsx                                 ││
│  │                      (Catch-all Route)                                  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Componenti Principali

| Componente | Descrizione |
|------------|-------------|
| **Custom Page** | Configurazione della pagina (slug, SEO, metadata) |
| **Display Order** | Configurazione del contenuto (sezioni, ordine, tipo) |
| **Hero Template** | Banner/hero opzionale per la pagina |
| **Lobby Sections** | Griglie di giochi organizzate per categoria/tipo |

---

## Architettura

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Request Flow                                       │
└─────────────────────────────────────────────────────────────────────────────┘

  Browser: GET /slots
              │
              ▼
  ┌─────────────────────────────────────────────────────────────────────────┐
  │                   Next.js Catch-All Route                                │
  │                   app/(public)/[...slug]/page.tsx                        │
  │                                                                          │
  │   params.slug = ["slots"]                                               │
  │   fullPath = "slots"                                                    │
  └─────────────────────────────────────────────────────────────────────────┘
              │
              │
    ┌─────────┴─────────┐
    │                   │
    ▼                   ▼
  [SERVER]            [CLIENT]
  
  ┌─────────────────┐   ┌─────────────────────────────────────────────────┐
  │ generateMetadata│   │ CustomPageClientContent                         │
  │ SEO, Open Graph │   │                                                 │
  │                 │   │ • useLobbyData() - Fetch display orders        │
  │ getCachedHero   │   │ • LobbySections - Render game grids            │
  │ Hero template   │   │ • FeaturedGamesSection - Recenti/Preferiti     │
  └─────────────────┘   └─────────────────────────────────────────────────┘
```

---

## Custom Pages API

### Data Types

```typescript
// File: CoreBridge/src/api/CustomPagesApi.ts

/**
 * Response DTO for custom page data
 */
export interface CustomPageResponseDto {
    id: string;
    display_name: string;        // Nome visualizzato (es: "Slots")
    slug: string;                // URL slug (es: "slots", "table-games/blackjack")
    description: string | null;  // Descrizione interna
    is_active: boolean;          // Se la pagina è attiva
    is_default: boolean;         // Se è la pagina default (home)
    sort_order: number;          // Ordine nel menu
    
    // SEO Metadata
    meta_title: string | null;
    meta_description: string | null;
    keywords: string[] | null;
    
    // Open Graph
    og_title: string | null;
    og_description: string | null;
    og_image: string | null;
    
    // Twitter Card
    twitter_title: string | null;
    twitter_description: string | null;
    twitter_image: string | null;
    
    // Robots
    no_index: boolean;
    no_follow: boolean;
    canonical_url: string | null;
    
    // Structured Data
    structured_data_type: string | null;  // 'webpage' | 'game' | 'category' | 'promotion'
    
    // Timestamps
    created_at: Date;
    updated_at: Date;
    created_by: string | null;
    
    // Relations count
    display_orders_count?: number;
}
```

### API Methods

```typescript
// File: CoreBridge/src/api/CustomPagesApi.ts

export class CustomPagesApi {
    private static basePath = "custom-pages";

    /**
     * Get all custom pages with pagination and filtering
     */
    public static async findAll(
        query: QueryCustomPageDto = {}
    ): Promise<PaginatedCustomPageResponseDto> {
        return APIClient.request<PaginatedCustomPageResponseDto>(this.basePath, {
            method: "GET",
            query,
        });
    }

    /**
     * Get the default custom page (home page)
     */
    public static async getDefault(): Promise<CustomPageResponseDto> {
        return APIClient.request<CustomPageResponseDto>(
            `${this.basePath}/default`,
            { method: "GET" }
        );
    }

    /**
     * Get a custom page by slug
     * Supports nested slugs (es: "table-games/blackjack")
     */
    public static async findBySlug(slug: string): Promise<CustomPageResponseDto> {
        return APIClient.request<CustomPageResponseDto>(
            `${this.basePath}/slug/${slug}`,
            { method: "GET" }
        );
    }

    /**
     * Get a custom page by ID
     */
    public static async findOne(id: string): Promise<CustomPageResponseDto> {
        return APIClient.request<CustomPageResponseDto>(
            `${this.basePath}/${id}`,
            { method: "GET" }
        );
    }
}
```

### Query Parameters

```typescript
export interface QueryCustomPageDto {
    page?: number;        // Pagination page
    limit?: number;       // Items per page
    is_active?: boolean;  // Filter by active status
    is_default?: boolean; // Filter by default status
    search?: string;      // Search in display_name, slug
    slug?: string;        // Exact slug match
}
```

---

## Display Orders API

I Display Orders definiscono **quali sezioni** mostrare su una pagina e in **quale ordine**.

### Data Types

```typescript
// File: CoreBridge/src/api/DisplayOrderApi.ts

// Tipi di contenuto visualizzabile
export enum DisplayOrderType {
    GAME_TYPES = "GAME_TYPES",           // Tipo di gioco (es: Slots, Table Games)
    CATEGORIES = "CATEGORIES",            // Categoria (es: Popular, New)
    CAROUSEL_LISTS = "CAROUSEL_LISTS",    // Carousel di elementi
    GAMES_LISTS = "GAMES_LISTS",          // Lista custom di giochi
    CUSTOM_PAGES = "CUSTOM_PAGES",        // Link a custom pages
}

// Dove mostrare l'elemento
export enum DisplayOrderDestination {
    LOBBY = "LOBBY",       // Nella lobby (griglia giochi)
    SIDEBAR = "SIDEBAR",   // Nella sidebar
}

// Tipo di riga nella lobby
export enum LobbyRowType {
    SINGLE = "SINGLE",                   // Riga singola
    DOUBLE = "DOUBLE",                   // Riga doppia
    NO_CAROUSEL = "NO_CAROUSEL",         // Senza carousel
    DOUBLE_EXPANDABLE = "DOUBLE_EXPANDABLE",
    SINGLE_EXPANDABLE = "SINGLE_EXPANDABLE",
    SINGLE_FREE_FLOW = "SINGLE_FREE_FLOW",
    DOUBLE_FREE_FLOW = "DOUBLE_FREE_FLOW",
}
```

### Enhanced Display Order Response

```typescript
export interface EnhancedDisplayOrderResponseDto {
    id: string;
    type: DisplayOrderType;
    entity_id: string;                    // ID dell'entità (categoria, tipo, lista)
    entity_name: string | null;           // Nome dell'entità
    order: number;                        // Posizione nell'ordine
    destination: DisplayOrderDestination;
    custom_name: string | null;           // Nome custom da mostrare
    custom_icon_svg_active: string | null;
    custom_icon_svg_disactive: string | null;
    lobby_row_type: LobbyRowType | null;
    custom_page_id: string | null;        // ID della custom page associata
    created_at: Date;
    
    // Dati embedded (popolati dall'API)
    carousel_list_data?: CarouselListResponseDto;
    games_list_data?: GamesListResponseDto;
    custom_page_data?: CustomPageResponseDto;
}
```

### API Methods per Custom Pages

```typescript
export class DisplayOrderApi {
    private static basePath = "display-order";

    /**
     * Get enhanced display orders by page slug
     * Ritorna tutti i display orders configurati per una specifica pagina
     */
    public static async findByPageSlug(
        slug: string
    ): Promise<EnhancedDisplayOrderResponseDto[]> {
        return APIClient.request<EnhancedDisplayOrderResponseDto[]>(
            `${this.basePath}/page/slug`,
            {
                method: "POST",
                body: { slug },
            }
        );
    }

    /**
     * Get enhanced display orders by page slug AND destination
     * Filtra per LOBBY o SIDEBAR
     */
    public static async findByPageSlugAndDestination(
        slug: string,
        destination: DisplayOrderDestination
    ): Promise<EnhancedDisplayOrderResponseDto[]> {
        return APIClient.request<EnhancedDisplayOrderResponseDto[]>(
            `${this.basePath}/page/slug/destination`,
            {
                method: "POST",
                body: { slug, destination },
            }
        );
    }

    /**
     * Get display orders for the DEFAULT page (home)
     */
    public static async findByDefaultPageAndDestination(
        destination: DisplayOrderDestination
    ): Promise<EnhancedDisplayOrderResponseDto[]> {
        return APIClient.request<EnhancedDisplayOrderResponseDto[]>(
            `${this.basePath}/page/default/destination/${destination}`,
            { method: "GET" }
        );
    }
}
```

---

## Routing e Page Component

### Catch-All Route

Il file `app/(public)/[...slug]/page.tsx` cattura tutte le URL dopo `/`:

```typescript
// File: app/(public)/[...slug]/page.tsx

// Force static rendering with ISR (2-minute revalidation)
export const dynamic = 'force-static';
export const revalidate = 120;

interface CustomPageProps {
    params: {
        slug: string[];  // Es: ["slots"] o ["table-games", "blackjack"]
    };
}

export default async function CustomPage({ params }: CustomPageProps) {
    const { slug } = params;
    
    // Ricostruisco il path completo per slug nested
    const fullPath = slug.join('/');  // "slots" o "table-games/blackjack"
    const pathname = `/${fullPath}`;  // "/slots" o "/table-games/blackjack"

    // 1️⃣ Pre-fetch hero (server-side, cached)
    let heroTemplateData = null;
    try {
        heroTemplateData = await getCachedHeroTemplate(pathname);
    } catch (error) {
        console.error('Failed to fetch hero template:', error);
    }

    // 2️⃣ Render page
    return (
        <section className="pb-4 md:pb-8">
            {/* Hero caricato server-side */}
            <DynamicHeroServer templateData={heroTemplateData} />

            {/* Contenuto della pagina - lobby items fetched client-side */}
            <CustomPageClientContent
                currentPath={fullPath}
                hasCustomHero={!!heroTemplateData}
            />
        </section>
    );
}
```

### Layout

```typescript
// File: app/(public)/[...slug]/layout.tsx

import GradientBackground from "@/components/glowing-bg"

export default function CustomPageLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <>
            <GradientBackground />
            {children}
        </>
    )
}
```

---

## Client Content Component

### CustomPageClientContent

```typescript
// File: app/(public)/[...slug]/CustomPageClientContent.tsx

"use client"

interface CustomPageClientContentProps {
    currentPath: string;       // Es: "slots", "table-games/blackjack"
    hasCustomHero?: boolean;   // Se esiste un hero per questa pagina
}

export function CustomPageClientContent({ 
    currentPath, 
    hasCustomHero 
}: CustomPageClientContentProps) {
    
    // 🚀 CRITICAL PERFORMANCE: Start prefetching before paint
    useLayoutEffect(() => {
        startLobbyPrefetch(currentPath);
    }, [currentPath]);

    const router = useRouter();
    
    // Fetch lobby data (display orders + games)
    const { 
        lobbySections, 
        isLoading, 
        error, 
        shouldRedirect 
    } = useLobbyData({ currentPath });

    // Redirect to home if no display orders found (and no hero)
    useEffect(() => {
        if (shouldRedirect && !isLoading) {
            if (hasCustomHero) {
                // Se c'è un hero, non fare redirect
                console.log(`Hero present for /${currentPath}. Skipping redirect.`);
                return;
            }
            console.log(`Redirecting from /${currentPath} to home`);
            router.replace('/');
        }
    }, [shouldRedirect, isLoading, hasCustomHero, currentPath, router]);

    // Estrai sezioni speciali
    const recentlyPlayedSection = lobbySections.find(s => s.id === 'recently-played');
    const bookmarksSection = lobbySections.find(s => s.id === 'bookmarks');
    
    // Filtra sezioni principali
    const mainLobbySections = lobbySections.filter(
        section => section.id !== 'recently-played' && section.id !== 'bookmarks'
    );

    // Enable swimlane deeplinks (es: /slots#hold-win)
    const { highlightedSlug } = useSwimlaneNavigation({
        enabled: !isLoading && mainLobbySections.length > 0
    });

    const hasFeaturedGames = 
        (recentlyPlayedSection?.games?.length || 0) > 0 || 
        (bookmarksSection?.games?.length || 0) > 0;

    return (
        <div className="space-y-6 mt-4 sm:mt-10">
            <section className="px-2 md:px-16 space-y-6 md:space-y-8">
                
                {/* Featured Games Section - Recently Played & My Favorites */}
                {!isLoading && hasFeaturedGames && (
                    <FeaturedGamesSection
                        recentlyPlayedGames={recentlyPlayedSection?.games || []}
                        bookmarkedGames={bookmarksSection?.games || []}
                    />
                )}

                {/* Lobby sections - Main game grids */}
                <LobbySections
                    lobbySections={mainLobbySections}
                    isLoading={isLoading}
                    error={error}
                    highlightedSlug={highlightedSlug}
                />
                
            </section>
        </div>
    );
}
```

---

## Lobby Data Hook

### useLobbyData

```typescript
// File: hooks/use-lobby-data.tsx

export interface LobbySection {
    id: string;
    title: string;
    games: Games[];
    lobbyRowType: LobbyRowType;
    order: number;
    type: 'GAMES' | 'CAROUSEL_LISTS';
    carouselListId?: string;  // Solo per CAROUSEL_LISTS
}

interface UseLobbyDataReturn {
    lobbySections: LobbySection[];
    allGames: Games[];
    isLoading: boolean;
    error: string | null;
    shouldRedirect: boolean;
    refetch: (clearUserData?: boolean) => Promise<void>;
}

export function useLobbyData({ currentPath }: UseLobbyDataProps = {}): UseLobbyDataReturn {
    const [lobbySections, setLobbySections] = useState<LobbySection[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [shouldRedirect, setShouldRedirect] = useState(false);

    const fetchLobbyData = useCallback(async () => {
        setIsLoading(true);

        try {
            // Get prefetched data (started early in useLayoutEffect)
            const prefetch = getLobbyPrefetch(currentPath);

            // 🚀 PHASE 1: Load critical lobby items first
            const lobbyItems = await prefetch.lobbyItems;

            if (!lobbyItems || lobbyItems.length === 0) {
                setShouldRedirect(true);
                return;
            }

            // Process each display order
            const sections = await Promise.all(
                lobbyItems.map(async (item): Promise<LobbySection | null> => {
                    const displayName = item.custom_name || item.entity_name || "Unknown";
                    const lobbyRowType = item.lobby_row_type || LobbyRowType.SINGLE;

                    // Handle CAROUSEL_LISTS
                    if (item.type === "CAROUSEL_LISTS") {
                        return {
                            id: item.id,
                            title: displayName,
                            games: [],
                            lobbyRowType,
                            order: item.order,
                            type: 'CAROUSEL_LISTS',
                            carouselListId: item.entity_id
                        };
                    }

                    // Handle GAMES_LISTS (games già embedded)
                    if (item.type === "GAMES_LISTS") {
                        const games = item.games_list_data?.items
                            ?.filter(i => i.enabled && i.game_data)
                            .map(i => i.game_data) || [];
                        
                        return games.length > 0 ? {
                            id: item.id,
                            title: displayName,
                            games,
                            lobbyRowType,
                            order: item.order,
                            type: 'GAMES'
                        } : null;
                    }

                    // Handle GAME_TYPES
                    if (item.type === "GAME_TYPES") {
                        const games = await GamesApi.getGamesByType(item.entity_name);
                        return games.length > 0 ? {
                            id: item.id,
                            title: displayName,
                            games,
                            lobbyRowType,
                            order: item.order,
                            type: 'GAMES'
                        } : null;
                    }

                    // Handle CATEGORIES
                    const games = await GamesApi.getGamesByCategory(item.entity_name);
                    return games.length > 0 ? {
                        id: item.id,
                        title: displayName,
                        games,
                        lobbyRowType,
                        order: item.order,
                        type: 'GAMES'
                    } : null;
                })
            );

            const validSections = sections.filter(Boolean) as LobbySection[];
            setLobbySections(validSections);
            setIsLoading(false);

            // 🚀 PHASE 2: Load non-critical data in background
            Promise.allSettled([
                prefetch.bookmarks,
                prefetch.recentlyPlayed
            ]).then(([bookmarksResult, recentlyPlayedResult]) => {
                // Add bookmarks and recently played sections...
            });

        } catch (err) {
            setError(err.message);
            setIsLoading(false);
        }
    }, [currentPath]);

    useEffect(() => {
        fetchLobbyData();
    }, [fetchLobbyData]);

    return { lobbySections, allGames, isLoading, error, shouldRedirect, refetch };
}
```

### Processing Display Order Types

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Display Order Type Processing                             │
└─────────────────────────────────────────────────────────────────────────────┘

type: "CATEGORIES"
    │
    ▼
GamesApi.getGamesByCategory(entity_name)
    │
    ▼
[Games array per quella categoria]

────────────────────────────────────────────────────────────────────────────────

type: "GAME_TYPES"
    │
    ▼
GamesApi.getGamesByType(entity_name)
    │
    ▼
[Games array per quel tipo]

────────────────────────────────────────────────────────────────────────────────

type: "GAMES_LISTS"
    │
    ▼
games_list_data.items (già inclusi nella response)
    │
    ▼
[Games array dalla lista custom]

────────────────────────────────────────────────────────────────────────────────

type: "CAROUSEL_LISTS"
    │
    ▼
{type: 'CAROUSEL_LISTS', carouselListId: entity_id}
    │
    ▼
[Renderizzato come carousel speciale]
```

---

## Prefetch e Caching Strategy

### Early Prefetch

```typescript
// File: lib/lobby-prefetch.ts

interface LobbyPrefetchData {
    bookmarks: Promise<DetailedBookmarkResponseDto[]>;
    recentlyPlayed: Promise<RecentlyPlayedResponseDto[]>;
    lobbyItems: Promise<EnhancedDisplayOrderResponseDto[]>;
}

// 🔒 IN-MEMORY CACHE (cleared on logout/login)
const lobbyItemsCacheMap = new Map<string, Promise<EnhancedDisplayOrderResponseDto[]>>();
let cachedBookmarksPromise: Promise<DetailedBookmarkResponseDto[]> | null = null;
let cachedRecentlyPlayedPromise: Promise<RecentlyPlayedResponseDto[]> | null = null;

/**
 * Start prefetching lobby data as early as possible
 * Called in useLayoutEffect (before paint)
 */
export function startLobbyPrefetch(slug?: string): LobbyPrefetchData {
    if (typeof window === 'undefined') {
        // SSR: return empty promises
        return { bookmarks: Promise.resolve([]), ... };
    }

    const cacheKey = normalizeSlug(slug);

    // 🚀 USER-SPECIFIC DATA: Cache globally (reuse across all pages)
    if (!cachedBookmarksPromise) {
        cachedBookmarksPromise = BookmarksApi.getDetailedBookmarks('high');
    }

    if (!cachedRecentlyPlayedPromise) {
        cachedRecentlyPlayedPromise = BookmarksApi.getRecentlyPlayed('high');
    }

    // 🚀 PAGE-SPECIFIC DATA: Cache per slug
    let lobbyItemsPromise: Promise<EnhancedDisplayOrderResponseDto[]>;

    if (lobbyItemsCacheMap.has(cacheKey)) {
        lobbyItemsPromise = lobbyItemsCacheMap.get(cacheKey)!;
    } else {
        lobbyItemsPromise = slug && slug !== '/'
            ? DisplayOrderApi.findByPageSlugAndDestination(slug, DisplayOrderDestination.LOBBY, 'high')
            : DisplayOrderApi.findByDefaultPageAndDestination(DisplayOrderDestination.LOBBY, 'high');

        lobbyItemsCacheMap.set(cacheKey, lobbyItemsPromise);
    }

    return {
        bookmarks: cachedBookmarksPromise,
        recentlyPlayed: cachedRecentlyPlayedPromise,
        lobbyItems: lobbyItemsPromise
    };
}
```

### Cache Strategy

| Dato | Tipo Cache | Scope | TTL | Quando Pulire |
|------|------------|-------|-----|---------------|
| **SEO Metadata** | Next.js file cache | Server | 2 min | Automatico (ISR) |
| **Hero Template** | Next.js file cache | Server | 2 min | Automatico (ISR) |
| **Display Orders** | In-memory Map | Client | Session | Logout/Login |
| **Bookmarks** | In-memory | Client | Session | Logout/Login |
| **Recently Played** | In-memory | Client | Session | Logout/Login |

### Security: Clear Cache on Auth Change

```typescript
// File: lib/lobby-prefetch.ts

/**
 * Clear all caches - CRITICAL for security on logout/login
 * Called by AuthProviderWrapper on user change
 */
export function clearAllLobbyCache(): void {
    lobbyItemsCacheMap.clear();
    cachedBookmarksPromise = null;
    cachedRecentlyPlayedPromise = null;
    console.log('[LobbyPrefetch] 🔒 ALL cache cleared for security');
}
```

---

## SEO e Metadata

### Dynamic Metadata Generation

```typescript
// File: app/(public)/[...slug]/page.tsx

export async function generateMetadata({ params }: CustomPageProps): Promise<Metadata> {
    const { slug } = params;
    const fullPath = slug.join('/');
    const pathname = `/${fullPath}`;

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const fullUrl = `${siteUrl}${pathname}`;

    try {
        // Fetch page metadata with ISR caching
        const pageData = await getCachedPageMetadata(fullPath);

        // Build structured data JSON-LD
        const buildStructuredData = () => {
            const baseSchema = {
                '@context': 'https://schema.org',
                name: pageData.meta_title || pageData.display_name,
                description: pageData.meta_description,
                url: fullUrl,
            };

            switch (pageData.structured_data_type) {
                case 'game':
                    return { ...baseSchema, '@type': 'Game', gamePlatform: 'Web Browser' };
                case 'category':
                    return { ...baseSchema, '@type': 'CollectionPage' };
                case 'promotion':
                    return { ...baseSchema, '@type': 'WebPage', specialty: 'Promotional Content' };
                default:
                    return { ...baseSchema, '@type': 'WebPage' };
            }
        };

        return {
            title: pageData.meta_title || pageData.display_name,
            description: pageData.meta_description,
            keywords: pageData.keywords,
            
            openGraph: {
                title: pageData.og_title || pageData.meta_title,
                description: pageData.og_description || pageData.meta_description,
                url: fullUrl,
                type: 'website',
                images: pageData.og_image ? [{ url: pageData.og_image }] : undefined,
            },
            
            twitter: {
                card: 'summary_large_image',
                title: pageData.twitter_title || pageData.og_title,
                description: pageData.twitter_description || pageData.og_description,
                images: pageData.twitter_image ? [pageData.twitter_image] : undefined,
            },
            
            robots: {
                index: !pageData.no_index,
                follow: !pageData.no_follow,
            },
            
            alternates: pageData.canonical_url 
                ? { canonical: pageData.canonical_url } 
                : undefined,
            
            other: {
                'script:ld+json': JSON.stringify(buildStructuredData()),
            },
        };
    } catch (error) {
        // Fallback metadata
        return {
            title: slug.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' - '),
            description: "Explore our custom gaming page",
        };
    }
}
```

### Metadata Cache

```typescript
// File: lib/cache/page-metadata-cache.ts

const CACHE_TTL = 120; // 2 minutes

export async function getCachedPageMetadata(slug: string): Promise<CustomPageResponseDto> {
    const cachedFetch = unstable_cache(
        async (slugParam: string) => {
            return await CustomPagesApi.findBySlug(slugParam);
        },
        [`page-metadata-${slug}`],
        {
            revalidate: CACHE_TTL,
            tags: ['page-metadata', `page-metadata-${slug}`]
        }
    );

    return await cachedFetch(slug);
}
```

---

## Hero Template

### Server-Side Hero Fetch

```typescript
// File: lib/cache/display-order-cache.ts

export async function getCachedHeroTemplate(pathname: string) {
    const cachedFetch = unstable_cache(
        async (path: string) => {
            return await HeroBuilderApi.getTemplateByRoute(path);
        },
        [`hero-template-${pathname}`],
        {
            revalidate: 120,
            tags: ['hero-template', `hero-template-${pathname}`]
        }
    );

    return await cachedFetch(pathname);
}
```

### Hero Rendering

```typescript
// In page.tsx
<DynamicHeroServer templateData={heroTemplateData} />
```

L'Hero viene:
- Fetchato server-side (cached 2 min)
- Passato come prop al componente
- Renderizzato SSR (no flash)

---

## Flusso Completo

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Complete Custom Page Flow                             │
└─────────────────────────────────────────────────────────────────────────────┘

[User visits /slots]
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1️⃣ NEXT.JS ROUTING                                                          │
│                                                                             │
│    Route Match: app/(public)/[...slug]/page.tsx                            │
│    params.slug = ["slots"]                                                  │
│    fullPath = "slots"                                                       │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2️⃣ SERVER-SIDE (page.tsx)                                                   │
│                                                                             │
│    generateMetadata():                                                      │
│    • getCachedPageMetadata("slots")                                         │
│    • Return: { title, description, openGraph, twitter, robots, ... }       │
│                                                                             │
│    CustomPage():                                                            │
│    • getCachedHeroTemplate("/slots")                                        │
│    • Render <DynamicHeroServer templateData={...} />                       │
│    • Render <CustomPageClientContent currentPath="slots" />                │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3️⃣ CLIENT HYDRATION (CustomPageClientContent)                               │
│                                                                             │
│    useLayoutEffect (BEFORE PAINT):                                         │
│    • startLobbyPrefetch("slots")                                           │
│      → DisplayOrderApi.findByPageSlugAndDestination("slots", "LOBBY")      │
│      → BookmarksApi.getDetailedBookmarks()                                  │
│      → BookmarksApi.getRecentlyPlayed()                                     │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 4️⃣ useLobbyData Hook                                                        │
│                                                                             │
│    Await prefetch.lobbyItems:                                              │
│    [                                                                        │
│      { type: "CATEGORIES", entity_name: "Slots", custom_name: "All Slots" }│
│      { type: "GAME_TYPES", entity_name: "Video Slots" }                    │
│      { type: "GAMES_LISTS", entity_name: "Featured", games_list_data: {...}}│
│    ]                                                                        │
│                                                                             │
│    Process each:                                                            │
│    • CATEGORIES → GamesApi.getGamesByCategory("Slots")                     │
│    • GAME_TYPES → GamesApi.getGamesByType("Video Slots")                   │
│    • GAMES_LISTS → games_list_data.items (già embedded)                    │
│                                                                             │
│    Result: lobbySections[]                                                  │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5️⃣ RENDERING                                                                │
│                                                                             │
│    ┌──────────────────────────────────────────────────────────────────────┐│
│    │ <DynamicHeroServer />                                                ││
│    │  └── Banner hero con CTA per la pagina                              ││
│    └──────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│    ┌──────────────────────────────────────────────────────────────────────┐│
│    │ <FeaturedGamesSection />                                             ││
│    │  └── Recently Played (se loggato)                                   ││
│    │  └── My Favorites (se loggato)                                      ││
│    └──────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│    ┌──────────────────────────────────────────────────────────────────────┐│
│    │ <LobbySections />                                                    ││
│    │  └── Section "All Slots" (36 games, SINGLE row)                     ││
│    │  └── Section "Video Slots" (24 games, DOUBLE row)                   ││
│    │  └── Section "Featured" (12 games, SINGLE_EXPANDABLE)               ││
│    └──────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Checklist di Implementazione

### Backend Setup

- [ ] Creare Custom Page via admin
  - [ ] Impostare slug (es: `slots`)
  - [ ] Configurare SEO metadata
  - [ ] Impostare structured_data_type
- [ ] Creare Display Orders per la pagina
  - [ ] Associare display orders al custom_page_id
  - [ ] Configurare tipo (CATEGORIES, GAME_TYPES, GAMES_LISTS)
  - [ ] Impostare ordine e lobby_row_type
- [ ] Opzionale: Creare Hero Template per la route

### Frontend Setup

- [ ] Importare API da CoreBridge
  - [ ] `CustomPagesApi`
  - [ ] `DisplayOrderApi`
  - [ ] `GamesApi`
- [ ] Implementare catch-all route `[...slug]/page.tsx`
- [ ] Implementare `CustomPageClientContent`
- [ ] Implementare `useLobbyData` hook
- [ ] Implementare prefetch strategy

### Caching

- [ ] Server-side cache per metadata (unstable_cache, 2 min)
- [ ] Server-side cache per hero template (unstable_cache, 2 min)
- [ ] Client-side cache per lobby items (Map, session lifetime)
- [ ] Clear cache on auth change

### SEO

- [ ] generateMetadata con tutti i campi
- [ ] Open Graph tags
- [ ] Twitter Card tags
- [ ] robots meta
- [ ] canonical URL
- [ ] JSON-LD structured data

### Error Handling

- [ ] Fallback metadata se API fallisce
- [ ] Redirect a home se no display orders (e no hero)
- [ ] Console logging per debug

---

## Esempio: Creare una Nuova Custom Page

### 1. Creare la Custom Page (Admin)

```json
{
  "display_name": "Table Games",
  "slug": "table-games",
  "meta_title": "Play Table Games Online | Zunado",
  "meta_description": "Enjoy blackjack, roulette, and more table games...",
  "keywords": ["table games", "blackjack", "roulette"],
  "structured_data_type": "category"
}
```

### 2. Creare Display Orders (Admin)

```json
[
  {
    "type": "CATEGORIES",
    "entity_id": "cat-blackjack",
    "order": 1,
    "custom_name": "Blackjack Games",
    "lobby_row_type": "DOUBLE",
    "custom_page_id": "page-table-games"
  },
  {
    "type": "CATEGORIES", 
    "entity_id": "cat-roulette",
    "order": 2,
    "custom_name": "Roulette Games",
    "lobby_row_type": "SINGLE",
    "custom_page_id": "page-table-games"
  }
]
```

### 3. Risultato

Visitando `/table-games`:
- SEO metadata caricati da CustomPage
- Hero caricato se configurato
- Due sezioni: "Blackjack Games" e "Roulette Games"
- Ogni sezione con i giochi della rispettiva categoria

---

Questa documentazione copre l'intero sistema delle Custom Pages, dal backend alla renderizzazione frontend.
