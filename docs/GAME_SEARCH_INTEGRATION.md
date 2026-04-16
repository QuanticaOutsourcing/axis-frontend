# Game Search Integration Guide

Questa guida documenta come è implementata la ricerca giochi nel frontend Zunado, per facilitare l'integrazione in altri progetti frontend.

## Architettura Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js + React)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                       GameSearchPanel                                │   │
│  │                                                                      │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────────┐   │   │
│  │  │   Search Input  │  │  Smart Filters  │  │ GameFiltersDialog  │   │   │
│  │  │   (debounced)   │  │   (chip tags)   │  │   (full filters)   │   │   │
│  │  └────────┬────────┘  └────────┬────────┘  └─────────┬──────────┘   │   │
│  │           │                    │                     │               │   │
│  │           └────────────────────┼─────────────────────┘               │   │
│  │                                │                                     │   │
│  │                                ▼                                     │   │
│  │                     ┌────────────────────┐                           │   │
│  │                     │   SearchApi.       │                           │   │
│  │                     │   searchGames()    │                           │   │
│  │                     └──────────┬─────────┘                           │   │
│  │                                │                                     │   │
│  │                                ▼                                     │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐│   │
│  │  │                     Results Grid                                 ││   │
│  │  │  - Trending Games (quando nessuna query)                        ││   │
│  │  │  - Search Results (quando query attiva)                         ││   │
│  │  │  - Load More (paginazione infinita)                             ││   │
│  │  └─────────────────────────────────────────────────────────────────┘│   │
│  │                                                                      │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐│   │
│  │  │                    Search History                                ││   │
│  │  │  (ricerche recenti ripetibili)                                  ││   │
│  │  └─────────────────────────────────────────────────────────────────┘│   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                       useGameLauncher Hook                           │   │
│  │  - Lancio gioco con routing a /gameplay/{gameId}                    │   │
│  │  - Check free spins e switch currency SC/GC                         │   │
│  │  - PostHog tracking                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND API                                       │
│                                                                             │
│  GET  /api/v1/search/get-search-panel-data                                 │
│       - Trending games (più cercati/giocati)                               │
│       - Recent searches (cronologia utente)                                │
│       - Providers disponibili                                              │
│       - Game types disponibili                                             │
│                                                                             │
│  POST /api/v1/search                                                        │
│       - Ricerca full-text per nome gioco                                   │
│       - Filtri per providers e game_types                                  │
│       - Paginazione con page/limit                                         │
│       - Ripeti ricerca con search_history_id                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. SearchApi - Layer API

### 1.1 DTOs (Data Transfer Objects)

```typescript
// Provider di giochi (es. "Pragmatic Play", "BGaming")
export interface GameProviderDto {
    id: string;
    name: string;
}

// Tipo di gioco (es. "Slots", "Blackjack", "Roulette")
export interface GameTypeDto {
    id: string;
    name: string;
}

// Dati custom del gioco (per display)
export interface CustomDataDto {
    name?: string;
    tileUrl?: string;       // URL immagine tile (priorità per display)
    hasVideo?: boolean;
    enabled_admin?: boolean;
    rtp?: number;           // Return to Player percentage
    volatility?: number;
    free_spins?: boolean;
    release_date?: Date;
    hit_ratio?: string;
    top_badges?: { TEXT: string; PRESET: string }[];
}

// Risultato singolo gioco dalla ricerca
export interface SearchGameResultDto {
    id: string;
    name: string;
    image?: string;
    guid?: string;          // Identificativo unico per lancio gioco
    provider?: GameProviderDto;
    game_types?: GameTypeDto[];
    free_spins?: boolean;
    rtp?: number;
    volatility?: number;
    release_date?: Date;
    enabled_admin?: boolean;
    hit_ratio?: string;
    customData?: CustomDataDto;
}

// Gioco trending (basato su ricerche/aperture)
export interface TrendingGameDto {
    game_id: string;
    game_name: string;
    game_image?: string;
    search_count: number;   // Quante volte è stato cercato/aperto
    provider?: GameProviderDto;
    game_types?: GameTypeDto[];
    customData?: CustomDataDto;
}

// Ricerca recente dell'utente
export interface RecentSearchDto {
    id: string;             // ID per ripetere la ricerca
    query: string;          // Testo cercato
    created_at: Date;
    search_details?: {
        query?: string;
        providers?: string[];
        game_types?: string[];
    };
}

// Dati iniziali del pannello di ricerca
export interface SearchPanelDataDto {
    trending_games: TrendingGameDto[];
    recent_searches: RecentSearchDto[];
    providers: GameProviderDto[];
    game_types: GameTypeDto[];
    total_trending: number;
    total_recent: number;
}

// Parametri richiesta ricerca
export interface SearchRequestDto {
    search_history_id?: string;  // Per ripetere una ricerca precedente
    query?: string;              // Testo da cercare
    providers?: string[];        // Filtro per provider IDs
    game_types?: string[];       // Filtro per game type IDs
    page?: number;               // Pagina (default: 1)
    limit?: number;              // Risultati per pagina (default: 30)
}

// Risposta ricerca paginata
export interface SearchResponseDto {
    games: SearchGameResultDto[];
    total: number;
    page: number;
    limit: number;
    total_pages: number;
    has_next_page: boolean;
    has_previous_page: boolean;
}

// Parametri per dati pannello
export interface SearchPanelQueryDto {
    trending_limit?: number;     // Limita trending games
    recent_limit?: number;       // Limita ricerche recenti
}
```

### 1.2 Implementazione SearchApi

```typescript
export class SearchApi {
    private static basePath = "api/v1/search";

    /**
     * Recupera i dati iniziali del pannello di ricerca:
     * - Trending games (i più cercati/giocati)
     * - Ricerche recenti dell'utente
     * - Lista providers disponibili
     * - Lista game types disponibili
     */
    public static async getSearchPanelData(
        options: SearchPanelQueryDto = {}
    ): Promise<SearchPanelDataDto> {
        return APIClient.request<SearchPanelDataDto>(
            `${this.basePath}/get-search-panel-data`,
            {
                method: "GET",
                query: options,
            }
        );
    }

    /**
     * Esegue una ricerca giochi con filtri
     * 
     * @param searchRequest - Parametri di ricerca
     * @returns Lista giochi paginata con metadata
     * 
     * Esempi:
     * - Solo testo: { query: "mega" }
     * - Con filtri: { query: "bonus", providers: ["pragmatic"], game_types: ["slots"] }
     * - Solo filtri: { providers: ["bgaming"], page: 1, limit: 30 }
     * - Ripeti ricerca: { search_history_id: "abc123" }
     */
    public static async searchGames(
        searchRequest: SearchRequestDto
    ): Promise<SearchResponseDto> {
        return APIClient.request<SearchResponseDto>(
            `${this.basePath}`,
            {
                method: "POST",
                body: searchRequest,
            }
        );
    }
}
```

---

## 2. GameSearchPanel Component

### 2.1 Stati Principali

```typescript
// Query di ricerca (testo inserito dall'utente)
const [query, setQuery] = useState("");

// Dati pannello caricati dall'API
const [panelData, setPanelData] = useState<SearchPanelData | null>(null);

// Risultati ricerca
const [resultsGames, setResultsGames] = useState<GridGame[]>([]);
const [resultsTotal, setResultsTotal] = useState<number>(0);

// Smart filters selezionati (chips)
type Chip = { id: string; label: string; category: 'providers' | 'game_types' };
const [selectedSmartFilters, setSelectedSmartFilters] = useState<Chip[]>([]);

// Stati paginazione
const [currentPage, setCurrentPage] = useState(1);
const [hasMoreResults, setHasMoreResults] = useState(false);
const [isLoadingMore, setIsLoadingMore] = useState(false);

// Stati UI
const [loading, setLoading] = useState(false);
const [isSearching, setIsSearching] = useState(false);
const [showMoreTrending, setShowMoreTrending] = useState(false);
```

### 2.2 Caricamento Dati Iniziali

```typescript
// Al mount del pannello, carica dati iniziali
useEffect(() => {
    let mounted = true;
    
    const load = async () => {
        try {
            setLoading(true);
            const data = await SearchApi.getSearchPanelData({});
            
            if (mounted) {
                setPanelData(data);
            }
        } catch (e) {
            if (mounted) {
                setError(e instanceof Error ? e.message : "Failed to load search data");
            }
        } finally {
            if (mounted) {
                setLoading(false);
            }
        }
    };
    
    load();
    return () => { mounted = false };
}, []);
```

### 2.3 Ricerca con Debounce

```typescript
// Riferimento per tracciare richieste stale
const latestRequestIdRef = useRef(0);

// Funzione di ricerca centralizzata
const performSearch = async (
    q: string, 
    providers: string[], 
    gameTypes: string[]
) => {
    // Se nessun criterio, pulisci risultati
    if (!q && providers.length === 0 && gameTypes.length === 0) {
        setResultsTotal(0);
        setResultsGames([]);
        setCurrentPage(1);
        setHasMoreResults(false);
        return;
    }
    
    // Incrementa ID richiesta per gestire risposte stale
    const requestId = ++latestRequestIdRef.current;
    
    try {
        setIsSearching(true);
        
        const data = await SearchApi.searchGames({ 
            query: q, 
            providers, 
            game_types: gameTypes, 
            page: 1, 
            limit: 30 
        });
        
        // Ignora risposta se è arrivata una richiesta più recente
        if (latestRequestIdRef.current !== requestId) return;
        
        // Mappa risultati per la griglia
        const games = (data.games || []).map((g) => ({
            guid: g.guid || "",
            name: g.name,
            image: g.image,
            customData: { tileUrl: g.customData?.tileUrl || g.image },
            providerDetails: { name: g.provider?.name }
        }));
        
        setResultsGames(games);
        setResultsTotal(data.total || games.length);
        setCurrentPage(1);
        setHasMoreResults(games.length < (data.total || 0));
        
    } catch (error) {
        console.error('Search failed:', error);
    } finally {
        if (latestRequestIdRef.current === requestId) {
            setIsSearching(false);
        }
    }
};

// Auto-ricerca con debounce quando cambiano query o filtri
useEffect(() => {
    const providers = selectedSmartFilters
        .filter(c => c.category === 'providers')
        .map(c => c.id);
    const gameTypes = selectedSmartFilters
        .filter(c => c.category === 'game_types')
        .map(c => c.id);
    
    // Debounce di 800ms
    const handle = setTimeout(() => {
        performSearch(query, providers, gameTypes);
    }, 800);
    
    return () => clearTimeout(handle);
}, [query, selectedSmartFilters]);
```

### 2.4 Paginazione "Load More"

```typescript
const loadMoreResults = async () => {
    if (isLoadingMore || !hasMoreResults) return;

    const providers = selectedSmartFilters
        .filter(c => c.category === 'providers')
        .map(c => c.id);
    const gameTypes = selectedSmartFilters
        .filter(c => c.category === 'game_types')
        .map(c => c.id);
    const nextPage = currentPage + 1;
    const currentGamesCount = resultsGames.length;

    try {
        setIsLoadingMore(true);
        
        const data = await SearchApi.searchGames({
            query,
            providers,
            game_types: gameTypes,
            page: nextPage,
            limit: 30
        });

        const newGames = (data.games || []).map((g) => ({
            guid: g.guid || "",
            name: g.name,
            image: g.image,
            customData: { tileUrl: g.customData?.tileUrl || g.image },
            providerDetails: { name: g.provider?.name }
        }));

        // Aggiungi nuovi giochi alla lista esistente
        setResultsGames(prev => [...prev, ...newGames]);
        setCurrentPage(nextPage);
        
        const totalLoaded = currentGamesCount + newGames.length;
        setHasMoreResults(totalLoaded < (data.total || 0));
        
    } catch (error) {
        console.error('Load more failed:', error);
    } finally {
        setIsLoadingMore(false);
    }
};
```

### 2.5 Ripetizione Ricerca dalla Cronologia

```typescript
const repeatSearchFromHistory = async (
    searchHistoryId: string, 
    page = 1, 
    searchDetails: SearchDetails | undefined
) => {
    try {
        setIsSearching(true);
        
        // Chiama API con l'ID della ricerca salvata
        const data = await SearchApi.searchGames({ 
            search_history_id: searchHistoryId, 
            page 
        });
        
        // Ripristina query e filtri dall'oggetto search_details
        const details = searchDetails || {};
        setQuery(details.query || "");
        
        // Ricostruisci chips dai dettagli salvati
        const chips = buildChipsFromDetails({ 
            providers: details.providers || [], 
            game_types: details.game_types || [] 
        });
        setSelectedSmartFilters(chips);
        
        // Aggiorna risultati
        const games = (data.games || []).map((g) => ({
            guid: g.guid || "",
            name: g.name,
            image: g.image,
            customData: { tileUrl: g.customData?.tileUrl || g.image },
            providerDetails: { name: g.provider?.name }
        }));
        
        setResultsGames(games);
        setResultsTotal(data.total || games.length);
        setCurrentPage(1);
        setHasMoreResults(games.length < (data.total || 0));
        
    } catch (error) {
        console.error('Repeat search failed:', error);
    } finally {
        setIsSearching(false);
    }
};
```

### 2.6 Smart Filters (Chips)

```typescript
// Toggle di un filtro smart
const toggleSmartFilter = (id: string, label: string) => {
    const category = resolveCategory(id); // 'providers' o 'game_types'
    
    setSelectedSmartFilters(prev => {
        const exists = prev.some(p => p.id === id);
        if (exists) {
            // Rimuovi se già selezionato
            return prev.filter(p => p.id !== id);
        }
        // Aggiungi nuovo filtro
        return [...prev, { id, label, category }];
    });
};

// Determina la categoria di un filtro
const resolveCategory = (id: string): 'providers' | 'game_types' => {
    const providerCat = panelData?.providers?.find(p => p.id === id);
    if (providerCat) return 'providers';
    return 'game_types';
};

// Ordina chips: selezionati prima, poi alfabeticamente
const smartFiltersDisplay = useMemo(() => {
    const allChips = [...allFilterChips];
    const selectedIds = new Set(selectedSmartFilters.map(s => s.id));
    
    // Ordina: selezionati prima
    allChips.sort((a, b) => 
        Number(selectedIds.has(b.id)) - Number(selectedIds.has(a.id)) || 
        a.label.localeCompare(b.label)
    );
    
    return allChips;
}, [selectedSmartFilters, allFilterChips]);
```

---

## 3. GameFiltersDialog Component

### 3.1 Props Interface

```typescript
export type GameFiltersDialogProps = {
    categories?: Category[];     // Categorie di filtri (providers, game_types)
    onApply?: (selected: Record<string, string[]>) => void;
    onClear?: () => void;
    resultCount?: number;        // Numero risultati da mostrare nel pulsante
    query?: string;              // Query corrente per auto-search
    page?: number;
    limit?: number;
    onAutoSearch?: (payload, response) => void;  // Callback quando auto-search completa
    onSelectionChange?: (selection) => void;     // Sync selezione con parent
    onSearchLoadingChange?: (loading: boolean) => void;
    customTrigger?: (open: () => void) => React.ReactNode;  // Trigger custom
};

type Chip = { id: string; label: string; selected?: boolean };
type Category = { 
    id: string; 
    title: string; 
    subtitle?: string; 
    options: Chip[]; 
    visibleCount?: number;  // Quanti mostrare prima di "Show More"
};
```

### 3.2 Auto-Search con Inattività

```typescript
const INACTIVITY_MS = 800;
const lastInteractionRef = useRef<number>(0);
const userInteractedRef = useRef<boolean>(false);

// Toggle chip e traccia interazione
const toggleChip = (catId: string, chipId: string) => {
    userInteractedRef.current = true;
    lastInteractionRef.current = Date.now();
    
    setCategories(prev => prev.map(cat =>
        cat.id !== catId
            ? cat
            : { 
                ...cat, 
                options: cat.options.map(c => 
                    c.id === chipId ? { ...c, selected: !c.selected } : c
                ) 
            }
    ));
};

// Auto-search dopo 800ms di inattività
useEffect(() => {
    if (!open) return;
    
    lastInteractionRef.current = Date.now();
    
    const timer = setTimeout(async () => {
        // Verifica che l'utente abbia effettivamente interagito
        if (!open || !userInteractedRef.current) return;
        
        const now = Date.now();
        if (now - lastInteractionRef.current < INACTIVITY_MS - 10) return;

        const providers = selectedMap["providers"] || [];
        const gameTypes = selectedMap["table_games"] || selectedMap["game_types"] || [];
        
        // Non cercare se nulla selezionato e nessuna query
        if (providers.length === 0 && gameTypes.length === 0 && !query) return;
        
        const payload = {
            query: query || "",
            providers,
            game_types: gameTypes,
            page,
            limit
        };

        try {
            onSearchLoadingChange?.(true);
            const data = await SearchApi.searchGames(payload);
            onAutoSearch?.(payload, data);
        } catch {
            // Silent fail
        } finally {
            onSearchLoadingChange?.(false);
            userInteractedRef.current = false;
        }
    }, INACTIVITY_MS);
    
    return () => clearTimeout(timer);
}, [categories, open, query, page, limit, selectedMap]);
```

---

## 4. useGameLauncher Hook

### 4.1 Implementazione

```typescript
export function useGameLauncher(userId?: string) {
    const router = useRouter();
    const { currency: currentCurrency, setCurrency } = useCurrency();

    /**
     * Apre un gioco direttamente (senza controlli)
     */
    const openGame = useCallback((
        gameId: string, 
        gameName?: string, 
        trackingCurrencyOverride?: string
    ) => {
        const currencyForTracking = trackingCurrencyOverride ?? currentCurrency;

        // Track in PostHog
        posthog.capture('game.opened', {
            game_id: gameId,
            game_name: gameName || 'Unknown',
            wallet_selected: currencyForTracking === 'FC' ? 'SC' : 'GC',
            user_id: userId,
        });

        // Chiudi pannelli aperti
        window.dispatchEvent(new CustomEvent('zunado:close-panels'));
        
        // Naviga alla pagina gameplay
        router.push(`/gameplay/${gameId}`);
    }, [router, currentCurrency, userId]);

    /**
     * Lancia un gioco con controllo free spins
     * Se l'utente ha free spins e non è su SC, mostra modal
     */
    const launchGame = useCallback(async (
        gameId: string, 
        gameName?: string
    ) => {
        // Se non loggato, apri direttamente
        if (!userId) {
            openGame(gameId, gameName);
            return;
        }

        // Se già su SC (FC), apri direttamente
        if (currentCurrency === 'FC') {
            openGame(gameId, gameName);
            return;
        }

        try {
            // Controlla se ha free spins per questo gioco
            const freeSpinsRewards = await UserRewardsApi.getMyAvailableFreeSpins();
            
            const freeSpins = freeSpinsRewards?.map(reward => ({
                gameGuid: reward.game_guid,
                gameId: reward.reward_data?.game_id,
                gameName: reward.game_name,
                remainingSpins: reward.remaining_spins || 0
            })) || [];

            const matchingFs = freeSpins?.find((fs) => 
                fs.remainingSpins > 0 && 
                (fs.gameGuid === gameId || fs.gameId === gameId)
            );

            if (matchingFs) {
                // Ha free spins: mostra modal per switch a SC
                setModalState({
                    isOpen: true,
                    gameName: gameName || matchingFs.gameName,
                    onConfirm: () => {
                        setCurrency('FC'); // Switch a SC
                        openGame(gameId, gameName, 'FC');
                    }
                });
                return;
            }

            // Nessun free spin: apri normalmente
            openGame(gameId, gameName);
            
        } catch (error) {
            console.error('Error checking free spins:', error);
            openGame(gameId, gameName);
        }
    }, [userId, currentCurrency, openGame, setCurrency]);

    return {
        launchGame,  // Con controllo free spins
        openGame,    // Senza controlli
    };
}
```

### 4.2 Utilizzo

```typescript
// Nel componente
const { user } = useHybridAuth();
const { launchGame } = useGameLauncher(user?.getId());

// Handler per click su gioco
const handlePlayGame = useCallback((gameId: string, gameName?: string) => {
    launchGame(gameId, gameName);
}, [launchGame]);

// Nel JSX
<GameCard
    id={game.guid}
    name={game.name}
    image={game.customData?.tileUrl}
    onPlay={handlePlayGame}
/>
```

---

## 5. Componente Completo: Esempio Utilizzo

```tsx
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { SearchApi, SearchPanelDataDto, SearchGameResultDto } from 'corebridge';
import { useHybridAuth } from '@/hooks/use-hybrid-auth';
import { useGameLauncher } from '@/hooks/use-game-launcher';
import { GamesGrid } from '@/components/games-grid';
import GameFiltersDialog from './GameFiltersDialog';

type GridGame = {
    guid: string;
    name: string;
    image?: string;
    customData?: { tileUrl?: string };
    providerDetails?: { name?: string };
};

export default function GameSearchPanel() {
    // === STATI ===
    const [query, setQuery] = useState("");
    const [panelData, setPanelData] = useState<SearchPanelDataDto | null>(null);
    const [resultsGames, setResultsGames] = useState<GridGame[]>([]);
    const [resultsTotal, setResultsTotal] = useState(0);
    const [selectedFilters, setSelectedFilters] = useState<{
        id: string;
        label: string;
        category: 'providers' | 'game_types';
    }[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    // === HOOKS ===
    const { user } = useHybridAuth();
    const { launchGame } = useGameLauncher(user?.getId());
    const latestRequestId = useRef(0);

    // === CARICAMENTO INIZIALE ===
    useEffect(() => {
        SearchApi.getSearchPanelData({}).then(setPanelData).catch(console.error);
    }, []);

    // === RICERCA CON DEBOUNCE ===
    useEffect(() => {
        const providers = selectedFilters.filter(f => f.category === 'providers').map(f => f.id);
        const gameTypes = selectedFilters.filter(f => f.category === 'game_types').map(f => f.id);

        if (!query && providers.length === 0 && gameTypes.length === 0) {
            setResultsGames([]);
            setResultsTotal(0);
            return;
        }

        const timeout = setTimeout(async () => {
            const requestId = ++latestRequestId.current;
            setIsSearching(true);

            try {
                const data = await SearchApi.searchGames({
                    query,
                    providers,
                    game_types: gameTypes,
                    page: 1,
                    limit: 30,
                });

                if (latestRequestId.current !== requestId) return;

                const games = data.games.map(g => ({
                    guid: g.guid || g.id,
                    name: g.name,
                    image: g.image,
                    customData: { tileUrl: g.customData?.tileUrl || g.image },
                    providerDetails: { name: g.provider?.name },
                }));

                setResultsGames(games);
                setResultsTotal(data.total);
                setCurrentPage(1);
                setHasMore(games.length < data.total);
            } finally {
                if (latestRequestId.current === requestId) {
                    setIsSearching(false);
                }
            }
        }, 800);

        return () => clearTimeout(timeout);
    }, [query, selectedFilters]);

    // === HANDLERS ===
    const handlePlay = useCallback((id: string, name?: string) => {
        launchGame(id, name);
    }, [launchGame]);

    const toggleFilter = useCallback((id: string, label: string, category: 'providers' | 'game_types') => {
        setSelectedFilters(prev => {
            const exists = prev.some(f => f.id === id);
            if (exists) return prev.filter(f => f.id !== id);
            return [...prev, { id, label, category }];
        });
    }, []);

    // === TRENDING (quando nessuna ricerca attiva) ===
    const trendingGames = useMemo(() => {
        return (panelData?.trending_games || []).slice(0, 6).map(g => ({
            guid: g.game_id,
            name: g.game_name,
            image: g.game_image,
            customData: { tileUrl: g.customData?.tileUrl || g.game_image },
            providerDetails: { name: g.provider?.name },
        }));
    }, [panelData]);

    // === RENDER ===
    return (
        <div className="p-4">
            {/* Search Input */}
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search games..."
                className="w-full p-3 rounded-lg bg-gray-800 text-white"
            />

            {/* Smart Filters */}
            <div className="mt-4 flex flex-wrap gap-2">
                {panelData?.providers.map(p => (
                    <button
                        key={p.id}
                        onClick={() => toggleFilter(p.id, p.name, 'providers')}
                        className={`px-3 py-1 rounded-full text-xs ${
                            selectedFilters.some(f => f.id === p.id)
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-700 text-gray-300'
                        }`}
                    >
                        {p.name}
                    </button>
                ))}
            </div>

            {/* Loading Indicator */}
            {isSearching && <div className="mt-4 text-center">Searching...</div>}

            {/* Results or Trending */}
            <div className="mt-6">
                {resultsTotal > 0 ? (
                    <>
                        <h3 className="text-lg font-bold mb-2">{resultsTotal} Results</h3>
                        <GamesGrid 
                            games={resultsGames} 
                            onPlay={handlePlay}
                            fixedColumns={3}
                        />
                        {hasMore && (
                            <button className="mt-4 w-full py-2 bg-purple-600 rounded-lg">
                                Load More
                            </button>
                        )}
                    </>
                ) : !isSearching && query.length === 0 && (
                    <>
                        <h3 className="text-lg font-bold mb-2">Trending</h3>
                        <GamesGrid 
                            games={trendingGames} 
                            onPlay={handlePlay}
                            fixedColumns={3}
                        />
                    </>
                )}
            </div>

            {/* Search History */}
            {panelData?.recent_searches && panelData.recent_searches.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-lg font-bold mb-2">Recent Searches</h3>
                    {panelData.recent_searches.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setQuery(s.query)}
                            className="block text-left text-sm text-gray-400 hover:text-white"
                        >
                            🔍 {s.query}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
```

---

## 6. Variabili d'Ambiente

```env
# URL base dell'API backend
NEXT_PUBLIC_API_URL=https://api.tuodominio.com

# PostHog (per tracking game.opened)
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

---

## 7. Flow Completi

### 7.1 Flow Ricerca con Debounce

```
1. Utente digita nella search box
   ↓
2. onChange aggiorna stato `query`
   ↓
3. useEffect rileva cambio query
   ↓
4. setTimeout(800ms) avvia debounce
   ↓
5. Se utente continua a digitare, timeout viene resettato
   ↓
6. Dopo 800ms di inattività:
   ├── Incrementa requestId (per gestire risposte stale)
   ├── Chiama SearchApi.searchGames({ query, providers, game_types })
   └── Backend salva in cronologia e restituisce risultati
   ↓
7. Frontend aggiorna resultsGames e resultsTotal
   ↓
8. GamesGrid renderizza risultati con animazione
```

### 7.2 Flow Lancio Gioco

```
1. Utente clicca su una GameCard
   ↓
2. handlePlay(gameId, gameName) chiamato
   ↓
3. launchGame() dal hook useGameLauncher
   ↓
4. Se utente non loggato → apri gioco direttamente
   ↓
5. Se utente loggato:
   ├── Controlla free spins via UserRewardsApi
   ├── Se ha free spins per quel gioco:
   │   ├── Mostra modal "Switch to SC?"
   │   └── Se conferma → setCurrency('FC') + openGame()
   └── Se non ha free spins → openGame() direttamente
   ↓
6. openGame():
   ├── Track PostHog event "game.opened"
   ├── Dispatch custom event "zunado:close-panels"
   └── router.push('/gameplay/{gameId}')
```

---

## 8. Checklist Implementazione

### API Layer
- [ ] Implementa `SearchApi.getSearchPanelData()` 
- [ ] Implementa `SearchApi.searchGames()`
- [ ] Definisci tutti i DTOs

### Componenti UI
- [ ] Crea componente `GameSearchPanel`
- [ ] Implementa search input con debounce
- [ ] Crea smart filters (chips) orizzontali scrollabili
- [ ] Crea `GameFiltersDialog` con categorie espandibili
- [ ] Implementa griglia risultati con `GamesGrid`
- [ ] Aggiungi paginazione "Load More"
- [ ] Mostra trending games quando nessuna query
- [ ] Implementa cronologia ricerche cliccabili

### Game Launcher
- [ ] Implementa hook `useGameLauncher`
- [ ] Gestisci controllo free spins
- [ ] Implementa modal switch currency
- [ ] Aggiungi tracking PostHog

### UX Features
- [ ] Skeleton loading durante ricerca
- [ ] Animazioni stagger per nuovi risultati
- [ ] Messaggio "No results" quando appropriato
- [ ] Autofocus su input all'apertura pannello
- [ ] Gestione risposte stale con requestId

### Testing
- [ ] Testa ricerca con vari filtri
- [ ] Testa paginazione
- [ ] Testa ripetizione ricerca da cronologia
- [ ] Testa lancio gioco con/senza free spins
- [ ] Testa su mobile (scroll orizzontale chips)
