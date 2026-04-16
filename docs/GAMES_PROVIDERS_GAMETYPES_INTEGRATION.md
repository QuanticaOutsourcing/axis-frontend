# Games, Providers e Game Types Integration Guide

Questo documento spiega come ottenere la lista di tutti i providers e game types, cercare giochi con filtri, e mostrare una modale con i risultati.

---

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [API Layer](#api-layer)
3. [SearchApi - Endpoint Principale](#searchapi---endpoint-principale)
4. [GamesApi - Endpoint Admin](#gamesapi---endpoint-admin)
5. [Data Types](#data-types)
6. [Esempio Completo: Modale con Filtri](#esempio-completo-modale-con-filtri)
7. [GameFiltersDialog Component](#gamefiltersdialog-component)
8. [Flusso di Ricerca](#flusso-di-ricerca)
9. [Checklist di Implementazione](#checklist-di-implementazione)

---

## Panoramica del Sistema

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     Games Search System                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────┐                                                    │
│  │  SearchApi          │ ◄── Endpoint pubblico per ricerca                 │
│  │  getSearchPanelData │     Ritorna: providers, game_types, trending      │
│  │  searchGames        │     Cerca giochi con filtri                       │
│  └─────────────────────┘                                                    │
│                                                                              │
│  ┌─────────────────────┐                                                    │
│  │  GamesApi           │ ◄── Endpoint admin con più dettagli               │
│  │  getAdminProviders  │     Providers con gameCount                       │
│  │  getAdminCategories │     Categorie con gameCount                       │
│  │  getGamesByType     │     Giochi per tipo                               │
│  │  getGamesByCategory │     Giochi per categoria                          │
│  └─────────────────────┘                                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## API Layer

### Import da CoreBridge

```typescript
import {
    // SearchApi e tipi
    SearchApi,
    SearchPanelDataDto,
    SearchRequestDto,
    SearchResponseDto,
    GameProviderDto,
    GameTypeDto,
    SearchGameResultDto,
    TrendingGameDto,
    
    // GamesApi e tipi
    GamesApi,
    Games,
    AdminProvidersResponseDto,
    AdminProviderResponseDto,
    AdminCategoriesResponseDto,
    AdminCategoryResponseDto,
    PublicGamesQueryDto,
    PublicGamesPaginatedResponseDto,
} from 'corebridge';
```

---

## SearchApi - Endpoint Principale

### getSearchPanelData()

Ritorna tutti i dati necessari per il pannello di ricerca in una sola chiamata:

```typescript
// File: CoreBridge/src/api/SearchApi.ts

export interface SearchPanelDataDto {
    trending_games: TrendingGameDto[];    // Giochi più cercati/giocati
    recent_searches: RecentSearchDto[];   // Ricerche recenti dell'utente
    providers: GameProviderDto[];         // Lista di tutti i providers
    game_types: GameTypeDto[];            // Lista di tutti i game types
    total_trending: number;
    total_recent: number;
}

export interface GameProviderDto {
    id: string;
    name: string;
}

export interface GameTypeDto {
    id: string;
    name: string;
}
```

**Utilizzo:**

```typescript
import { SearchApi } from 'corebridge';

// Fetch tutti i dati del pannello ricerca
const panelData = await SearchApi.getSearchPanelData({
    trending_limit: 10,  // Opzionale: limite trending games
    recent_limit: 5      // Opzionale: limite ricerche recenti
});

console.log('Providers:', panelData.providers);
// [
//   { id: "prov-1", name: "Pragmatic Play" },
//   { id: "prov-2", name: "NetEnt" },
//   { id: "prov-3", name: "Evolution Gaming" },
//   ...
// ]

console.log('Game Types:', panelData.game_types);
// [
//   { id: "type-1", name: "Slots" },
//   { id: "type-2", name: "Table Games" },
//   { id: "type-3", name: "Live Casino" },
//   ...
// ]
```

### searchGames()

Cerca giochi con filtri per providers, game types, e query testuale:

```typescript
// File: CoreBridge/src/api/SearchApi.ts

export interface SearchRequestDto {
    search_history_id?: string;  // ID ricerca precedente (opzionale)
    query?: string;              // Testo di ricerca
    providers?: string[];        // Array di provider IDs
    game_types?: string[];       // Array di game type IDs
    page?: number;               // Pagina (default: 1)
    limit?: number;              // Limite per pagina (default: 30)
}

export interface SearchResponseDto {
    games: SearchGameResultDto[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
    has_next_page: boolean;
    has_previous_page: boolean;
}

export interface SearchGameResultDto {
    id: string;
    name: string;
    image?: string;
    guid?: string;
    provider?: GameProviderDto;
    game_types?: GameTypeDto[];
    free_spins?: boolean;
    rtp?: number;
    volatility?: number;
    release_date?: Date;
    enabled_admin?: boolean;
    hit_ratio?: string;
    customData?: {
        name?: string;
        tileUrl?: string;
        hasVideo?: boolean;
        rtp?: number;
        volatility?: number;
        top_badges?: { TEXT: string; PRESET: string }[];
    };
}
```

**Utilizzo:**

```typescript
import { SearchApi, SearchRequestDto } from 'corebridge';

// Cerca tutti i giochi di Pragmatic Play
const results = await SearchApi.searchGames({
    providers: ["prov-pragmatic-play"],
    page: 1,
    limit: 30
});

// Cerca slot di NetEnt
const slotResults = await SearchApi.searchGames({
    query: "",
    providers: ["prov-netent"],
    game_types: ["type-slots"],
    page: 1,
    limit: 30
});

// Cerca per testo "dragon"
const searchResults = await SearchApi.searchGames({
    query: "dragon",
    page: 1,
    limit: 30
});

// Risultato
console.log(`Found ${results.total} games`);
console.log(`Page ${results.page} of ${results.total_pages}`);
results.games.forEach(game => {
    console.log(`- ${game.name} by ${game.provider?.name}`);
});
```

---

## GamesApi - Endpoint Admin

### getAdminProviders()

Ritorna tutti i providers con conteggio giochi (richiede autenticazione admin):

```typescript
// File: CoreBridge/src/api/GamesApi.ts

export interface AdminProviderResponseDto {
    id: string;
    name: string;
    image: string;
    enabled: boolean;
    created_at: Date;
    gameCount: number;          // Totale giochi del provider
    enabledGameCount: number;   // Giochi abilitati
}

export interface AdminProvidersResponseDto {
    data: AdminProviderResponseDto[];
    total: number;
    generatedAt: Date;
}
```

**Utilizzo:**

```typescript
import { GamesApi } from 'corebridge';

const response = await GamesApi.getAdminProviders();

console.log(`Total providers: ${response.total}`);
response.data.forEach(provider => {
    console.log(`${provider.name}: ${provider.enabledGameCount}/${provider.gameCount} games`);
});
```

### getAdminCategories()

Ritorna tutte le categorie con conteggio giochi:

```typescript
export interface AdminCategoryResponseDto {
    id: string;
    name: string;
    created_at: Date;
    gameCount: number;
}

export interface AdminCategoriesResponseDto {
    data: AdminCategoryResponseDto[];
    total: number;
    generatedAt: Date;
}
```

**Utilizzo:**

```typescript
import { GamesApi } from 'corebridge';

const response = await GamesApi.getAdminCategories();

response.data.forEach(category => {
    console.log(`${category.name}: ${category.gameCount} games`);
});
```

### getGamesByType() e getGamesByCategory()

Ottieni giochi filtrati per tipo o categoria:

```typescript
import { GamesApi, Games } from 'corebridge';

// Giochi per tipo (es: "Slots", "Table Games")
const slotGames: Games[] = await GamesApi.getGamesByType("Slots");

// Giochi per categoria (es: "Popular", "New")
const popularGames: Games[] = await GamesApi.getGamesByCategory("Popular");
```

### getAllGames()

Endpoint pubblico per cercare giochi con paginazione:

```typescript
import { GamesApi, PublicGamesQueryDto } from 'corebridge';

const query: PublicGamesQueryDto = {
    page: 1,
    limit: 20,
    provider: "Pragmatic Play",  // Filtra per provider name
    search: "dragon",            // Cerca nel nome
    sortBy: "name",
    sortOrder: "ASC"
};

const response = await GamesApi.getAllGames(query);

console.log(`Found ${response.meta.total} games`);
response.data.forEach(game => {
    console.log(`- ${game.name}`);
});
```

---

## Data Types

### Games (Base Game Type)

```typescript
export interface Games {
    id: string;
    name: string;
    image: string;
    guid: string;
    provider: string;
    created_at: Date;
    is_bookmarked?: boolean;
    
    categories?: Array<{
        id: string;
        name: string;
    }>;
    
    types?: Array<{
        id: string;
        name: string;
    }>;
    
    providerDetails?: {
        id: string;
        name: string;
        image?: string;
        enabled?: boolean;
        active?: boolean;
        created_at?: Date;
    } | null;
    
    customData?: {
        name?: string;           // Nome custom (sovrascrive name)
        tileUrl?: string;        // Immagine custom tile
        hasVideo: boolean;       // Se ha video preview
        enabled_admin?: boolean; // Abilitato da admin
        rtp?: number;            // Return to Player %
        volatility?: number;     // Volatilità (1-5)
        free_spins?: boolean;    // Supporta free spins
        release_date?: Date;
        hit_ratio?: string;
        top_badges?: TopBadgeDto[];
    };
}
```

### TrendingGameDto

```typescript
export interface TrendingGameDto {
    game_id: string;
    game_name: string;
    game_image?: string;
    search_count: number;         // Numero di ricerche/aperture
    provider?: GameProviderDto;
    game_types?: GameTypeDto[];
    customData?: {
        name?: string;
        tileUrl?: string;
        hasVideo?: boolean;
        rtp?: number;
        volatility?: number;
        top_badges?: { TEXT: string; PRESET: string }[];
    };
}
```

---

## Esempio Completo: Modale con Filtri

### Componente GamesFilterModal

```typescript
"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { 
    SearchApi, 
    SearchResponseDto, 
    GameProviderDto, 
    GameTypeDto,
    SearchGameResultDto 
} from 'corebridge';
import { useState, useEffect, useCallback } from 'react';

interface GamesFilterModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onGameSelect?: (game: SearchGameResultDto) => void;
}

export function GamesFilterModal({ 
    open, 
    onOpenChange,
    onGameSelect 
}: GamesFilterModalProps) {
    // ==================== STATE ====================
    
    // Dati dal server
    const [providers, setProviders] = useState<GameProviderDto[]>([]);
    const [gameTypes, setGameTypes] = useState<GameTypeDto[]>([]);
    const [games, setGames] = useState<SearchGameResultDto[]>([]);
    
    // Loading states
    const [loadingPanel, setLoadingPanel] = useState(false);
    const [loadingGames, setLoadingGames] = useState(false);
    
    // Filtri selezionati
    const [selectedProviders, setSelectedProviders] = useState<string[]>([]);
    const [selectedGameTypes, setSelectedGameTypes] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    
    // Pagination
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalGames, setTotalGames] = useState(0);
    const LIMIT = 30;

    // ==================== FETCH PANEL DATA ====================
    
    useEffect(() => {
        if (!open) return;
        
        const fetchPanelData = async () => {
            setLoadingPanel(true);
            try {
                const data = await SearchApi.getSearchPanelData({
                    trending_limit: 10,
                    recent_limit: 5
                });
                setProviders(data.providers);
                setGameTypes(data.game_types);
            } catch (error) {
                console.error('Failed to fetch panel data:', error);
            } finally {
                setLoadingPanel(false);
            }
        };
        
        fetchPanelData();
    }, [open]);

    // ==================== SEARCH GAMES ====================
    
    const searchGames = useCallback(async () => {
        setLoadingGames(true);
        try {
            const response = await SearchApi.searchGames({
                query: searchQuery,
                providers: selectedProviders,
                game_types: selectedGameTypes,
                page,
                limit: LIMIT
            });
            
            setGames(response.games);
            setTotalPages(response.total_pages);
            setTotalGames(response.total);
        } catch (error) {
            console.error('Failed to search games:', error);
        } finally {
            setLoadingGames(false);
        }
    }, [searchQuery, selectedProviders, selectedGameTypes, page]);

    // Trigger search when filters change
    useEffect(() => {
        if (!open) return;
        searchGames();
    }, [open, searchGames]);

    // ==================== FILTER HANDLERS ====================
    
    const toggleProvider = (providerId: string) => {
        setSelectedProviders(prev => 
            prev.includes(providerId)
                ? prev.filter(id => id !== providerId)
                : [...prev, providerId]
        );
        setPage(1); // Reset to first page
    };

    const toggleGameType = (typeId: string) => {
        setSelectedGameTypes(prev => 
            prev.includes(typeId)
                ? prev.filter(id => id !== typeId)
                : [...prev, typeId]
        );
        setPage(1);
    };

    const clearFilters = () => {
        setSelectedProviders([]);
        setSelectedGameTypes([]);
        setSearchQuery("");
        setPage(1);
    };

    // ==================== RENDER ====================
    
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col p-0">
                <div className="px-6 py-4 border-b border-gray-700">
                    <DialogTitle className="text-xl font-bold">
                        Tutti i Giochi
                    </DialogTitle>
                    
                    {/* Search Input */}
                    <div className="mt-4">
                        <input
                            type="text"
                            placeholder="Cerca giochi..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                            }}
                            className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-600 
                                     text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                        />
                    </div>
                </div>
                
                <div className="flex flex-1 overflow-hidden">
                    {/* ==================== SIDEBAR FILTRI ==================== */}
                    <div className="w-64 border-r border-gray-700 p-4 overflow-y-auto">
                        {loadingPanel ? (
                            <div className="text-center py-4 text-gray-400">
                                Caricamento filtri...
                            </div>
                        ) : (
                            <>
                                {/* Providers Section */}
                                <div className="mb-6">
                                    <h3 className="font-bold text-white mb-3 uppercase text-sm">
                                        Providers ({providers.length})
                                    </h3>
                                    <div className="space-y-1 max-h-48 overflow-y-auto">
                                        {providers.map(provider => (
                                            <button
                                                key={provider.id}
                                                onClick={() => toggleProvider(provider.id)}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                                    selectedProviders.includes(provider.id)
                                                        ? 'bg-purple-600 text-white'
                                                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                                }`}
                                            >
                                                {provider.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Game Types Section */}
                                <div className="mb-6">
                                    <h3 className="font-bold text-white mb-3 uppercase text-sm">
                                        Game Types ({gameTypes.length})
                                    </h3>
                                    <div className="space-y-1">
                                        {gameTypes.map(type => (
                                            <button
                                                key={type.id}
                                                onClick={() => toggleGameType(type.id)}
                                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                                    selectedGameTypes.includes(type.id)
                                                        ? 'bg-purple-600 text-white'
                                                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                                }`}
                                            >
                                                {type.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Clear Filters Button */}
                                {(selectedProviders.length > 0 || selectedGameTypes.length > 0) && (
                                    <button
                                        onClick={clearFilters}
                                        className="w-full py-2 text-sm text-purple-400 hover:text-purple-300 
                                                 border border-purple-400 rounded-lg"
                                    >
                                        Pulisci Filtri
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                    
                    {/* ==================== GAMES GRID ==================== */}
                    <div className="flex-1 p-4 overflow-y-auto">
                        {/* Results Count */}
                        <div className="mb-4 text-sm text-gray-400">
                            {totalGames} giochi trovati
                            {selectedProviders.length > 0 && (
                                <span> • {selectedProviders.length} provider selezionati</span>
                            )}
                            {selectedGameTypes.length > 0 && (
                                <span> • {selectedGameTypes.length} tipi selezionati</span>
                            )}
                        </div>
                        
                        {loadingGames ? (
                            <div className="text-center py-10 text-gray-400">
                                Caricamento giochi...
                            </div>
                        ) : games.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                Nessun gioco trovato con i filtri selezionati
                            </div>
                        ) : (
                            <>
                                {/* Games Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {games.map(game => (
                                        <div 
                                            key={game.id}
                                            onClick={() => onGameSelect?.(game)}
                                            className="rounded-lg overflow-hidden bg-gray-800 cursor-pointer 
                                                     hover:ring-2 hover:ring-purple-500 transition-all"
                                        >
                                            {/* Game Image */}
                                            <div className="aspect-video relative overflow-hidden">
                                                <img 
                                                    src={game.customData?.tileUrl || game.image || '/placeholder-game.png'} 
                                                    alt={game.name}
                                                    className="w-full h-full object-cover"
                                                />
                                                
                                                {/* Badges */}
                                                {game.customData?.top_badges && game.customData.top_badges.length > 0 && (
                                                    <div className="absolute top-2 left-2">
                                                        <span className="px-2 py-1 text-xs bg-purple-600 text-white rounded">
                                                            {game.customData.top_badges[0].TEXT}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {/* Game Info */}
                                            <div className="p-3">
                                                <div className="font-medium text-white truncate">
                                                    {game.customData?.name || game.name}
                                                </div>
                                                <div className="text-xs text-gray-400 mt-1">
                                                    {game.provider?.name}
                                                </div>
                                                
                                                {/* RTP & Volatility */}
                                                {(game.rtp || game.volatility) && (
                                                    <div className="flex gap-2 mt-2 text-xs text-gray-500">
                                                        {game.rtp && <span>RTP: {game.rtp}%</span>}
                                                        {game.volatility && <span>Vol: {game.volatility}/5</span>}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                
                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-4 mt-6 py-4">
                                        <button
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className="px-4 py-2 rounded-lg bg-gray-700 text-white 
                                                     disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Precedente
                                        </button>
                                        
                                        <span className="text-gray-400">
                                            Pagina {page} di {totalPages}
                                        </span>
                                        
                                        <button
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            disabled={page === totalPages}
                                            className="px-4 py-2 rounded-lg bg-gray-700 text-white 
                                                     disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Successiva
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
```

### Utilizzo del Componente

```typescript
"use client";

import { useState } from 'react';
import { GamesFilterModal } from './GamesFilterModal';
import { SearchGameResultDto } from 'corebridge';

export function MyPage() {
    const [modalOpen, setModalOpen] = useState(false);

    const handleGameSelect = (game: SearchGameResultDto) => {
        console.log('Selected game:', game);
        // Navigate to game or launch it
        window.location.href = `/gameplay/${game.guid || game.id}`;
    };

    return (
        <div>
            <button 
                onClick={() => setModalOpen(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg"
            >
                Sfoglia Tutti i Giochi
            </button>

            <GamesFilterModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                onGameSelect={handleGameSelect}
            />
        </div>
    );
}
```

---

## GameFiltersDialog Component

Il progetto include già un componente `GameFiltersDialog` in `components/ui/search/GameFiltersDialog.tsx` che puoi usare:

```typescript
import GameFiltersDialog from "@/components/ui/search/GameFiltersDialog";

// Prepara le categorie dai dati API
const categories = [
    {
        id: "providers",
        title: "GAME PROVIDERS",
        options: providers.map(p => ({
            id: p.id,
            label: p.name,
            selected: selectedProviders.includes(p.id)
        })),
        visibleCount: 6  // Mostra solo 6, poi "Show More"
    },
    {
        id: "game_types",
        title: "GAME TYPES",
        options: gameTypes.map(t => ({
            id: t.id,
            label: t.name,
            selected: selectedGameTypes.includes(t.id)
        }))
    }
];

<GameFiltersDialog
    categories={categories}
    query={searchQuery}
    page={1}
    limit={30}
    resultCount={totalGames}
    onApply={(selected) => {
        // selected = { providers: ["id1", "id2"], game_types: ["id3"] }
        setSelectedProviders(selected.providers || []);
        setSelectedGameTypes(selected.game_types || []);
    }}
    onClear={() => {
        setSelectedProviders([]);
        setSelectedGameTypes([]);
    }}
    onAutoSearch={(payload, response) => {
        // Chiamato automaticamente dopo 800ms di inattività
        setGames(response.games);
        setTotalGames(response.total);
    }}
    onSelectionChange={(selection) => {
        // selection.providers = [{ id, label }, ...]
        // selection.game_types = [{ id, label }, ...]
        console.log('Selection changed:', selection);
    }}
/>
```

### Props del GameFiltersDialog

| Prop | Tipo | Descrizione |
|------|------|-------------|
| `categories` | `Category[]` | Array di categorie con opzioni |
| `query` | `string` | Query di ricerca corrente |
| `page` | `number` | Pagina corrente |
| `limit` | `number` | Limite risultati per pagina |
| `resultCount` | `number` | Numero totale risultati da mostrare |
| `onApply` | `(selected) => void` | Chiamato quando si preme "Show Results" |
| `onClear` | `() => void` | Chiamato quando si preme "Clear Filters" |
| `onAutoSearch` | `(payload, response) => void` | Auto-search dopo 800ms inattività |
| `onSelectionChange` | `(selection) => void` | Chiamato ad ogni cambio selezione |
| `customTrigger` | `(open) => ReactNode` | Trigger custom per aprire il dialog |

---

## Flusso di Ricerca

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Game Search Flow                                      │
└─────────────────────────────────────────────────────────────────────────────┘

[Apertura Modale]
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1️⃣ Fetch Panel Data                                                         │
│                                                                             │
│    SearchApi.getSearchPanelData()                                          │
│    └── Ritorna: { providers, game_types, trending_games, recent_searches } │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2️⃣ Mostra Filtri                                                            │
│                                                                             │
│    ┌─────────────────┐   ┌─────────────────┐                               │
│    │ PROVIDERS       │   │ GAME TYPES      │                               │
│    │ ○ Pragmatic     │   │ ○ Slots         │                               │
│    │ ● NetEnt        │   │ ● Table Games   │                               │
│    │ ○ Evolution     │   │ ○ Live Casino   │                               │
│    └─────────────────┘   └─────────────────┘                               │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         │ [User seleziona filtri]
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 3️⃣ Search Games                                                             │
│                                                                             │
│    SearchApi.searchGames({                                                 │
│        query: "dragon",                                                    │
│        providers: ["netent-id"],                                           │
│        game_types: ["table-games-id"],                                     │
│        page: 1,                                                            │
│        limit: 30                                                           │
│    })                                                                      │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 4️⃣ Mostra Risultati                                                         │
│                                                                             │
│    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐                     │
│    │  Game 1  │ │  Game 2  │ │  Game 3  │ │  Game 4  │                     │
│    │  [img]   │ │  [img]   │ │  [img]   │ │  [img]   │                     │
│    │  NetEnt  │ │  NetEnt  │ │  NetEnt  │ │  NetEnt  │                     │
│    └──────────┘ └──────────┘ └──────────┘ └──────────┘                     │
│                                                                             │
│    [◀ Prev]  Pagina 1 di 5  [Next ▶]                                       │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         │ [User clicca su gioco]
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 5️⃣ Azione                                                                   │
│                                                                             │
│    • Navigate to /gameplay/{gameId}                                        │
│    • or call useGameLauncher().launchGame(gameId)                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Checklist di Implementazione

### Setup API

- [ ] Import `SearchApi` da CoreBridge
- [ ] Import `GamesApi` da CoreBridge (se serve admin)
- [ ] Configurare `APIClient` con autenticazione

### Fetch Dati

- [ ] Chiamare `SearchApi.getSearchPanelData()` all'apertura modale
- [ ] Salvare `providers` e `game_types` in state
- [ ] Gestire loading state

### Gestione Filtri

- [ ] State per `selectedProviders: string[]`
- [ ] State per `selectedGameTypes: string[]`
- [ ] State per `searchQuery: string`
- [ ] Funzioni `toggleProvider()` e `toggleGameType()`
- [ ] Funzione `clearFilters()`

### Ricerca Giochi

- [ ] Chiamare `SearchApi.searchGames()` quando cambiano i filtri
- [ ] Implementare debounce per evitare troppe chiamate
- [ ] Gestire paginazione (`page`, `totalPages`)
- [ ] Mostrare loading state

### UI Componenti

- [ ] Dialog/Modal container
- [ ] Sidebar con filtri (providers, game types)
- [ ] Grid di giochi
- [ ] Paginazione
- [ ] Search input (opzionale)
- [ ] Contatore risultati

### Azioni sui Giochi

- [ ] Click handler per selezionare gioco
- [ ] Navigate to gameplay page o launch game
- [ ] Opzionale: bookmark/favorite button

---

## API Reference Rapida

```typescript
// ========== SEARCH API ==========

// Fetch panel data (providers, game types, trending)
const panelData = await SearchApi.getSearchPanelData({ 
    trending_limit: 10, 
    recent_limit: 5 
});

// Search games with filters
const results = await SearchApi.searchGames({
    query: "dragon",
    providers: ["provider-id-1", "provider-id-2"],
    game_types: ["type-id-1"],
    page: 1,
    limit: 30
});

// ========== GAMES API ==========

// Get games by type
const games = await GamesApi.getGamesByType("Slots");

// Get games by category
const games = await GamesApi.getGamesByCategory("Popular");

// Get all games (public, paginated)
const response = await GamesApi.getAllGames({
    page: 1,
    limit: 20,
    provider: "Pragmatic Play",
    search: "dragon"
});

// Admin: Get all providers with counts
const providers = await GamesApi.getAdminProviders();

// Admin: Get all categories with counts
const categories = await GamesApi.getAdminCategories();
```

---

Questa documentazione copre tutto il necessario per implementare la ricerca giochi con filtri per provider e game type.
