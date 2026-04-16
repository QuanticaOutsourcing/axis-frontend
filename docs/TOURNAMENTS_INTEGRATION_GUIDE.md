# Tournaments Integration Guide

Guida completa per integrare il sistema di tornei su un frontend differente.

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [API Endpoints](#api-endpoints)
3. [Tipi e Interfacce](#tipi-e-interfacce)
4. [Flusso di Integrazione](#flusso-di-integrazione)
5. [Componenti UI](#componenti-ui)
6. [Gestione dello Stato](#gestione-dello-stato)
7. [Best Practices](#best-practices)

---

## Panoramica del Sistema

Il sistema di tornei è basato su una SDK chiamata **CoreBridge** che espone API per:
- Recuperare tornei disponibili (attivi, programmati, completati)
- Gestire la partecipazione degli utenti (join/leave)
- Visualizzare leaderboard in tempo reale
- Gestire inviti e premi

### Architettura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend UI   │────▶│    CoreBridge   │────▶│   Backend API   │
│  (React/Next)   │     │      SDK        │     │    (NestJS)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## API Endpoints

### Tornei Disponibili

```typescript
// GET tornei disponibili con filtri
TournamentsApi.getAvailableTournaments(query: TournamentUserQueryDto)

// Query parameters disponibili:
interface TournamentUserQueryDto {
  status?: TournamentStatus;          // 'ACTIVE' | 'SCHEDULED' | 'COMPLETED'
  page?: number;                       // Default: 1
  limit?: number;                      // Default: 50
  includeLeaderboard?: boolean;        // Include top N leaders
  leaderboardSize?: number;            // Numero di leaders da includere (default: 3)
  includeEntryFees?: boolean;          // Include stima costi di ingresso
  includeGames?: boolean;              // Include dettagli giochi associati
  includePrizes?: boolean;             // Include dettagli premi
  betCurrency?: BetCurrency;           // 'GC' | 'FC' per filtrare per valuta
}
```

### Risposta Tornei

```typescript
interface PaginatedTournamentResponse {
  data: Tournament[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
```

### Altri Endpoints

```typescript
// Dettagli singolo torneo
TournamentsApi.getTournamentDetails(id: string): Promise<Tournament>

// Leaderboard torneo
TournamentsApi.getTournamentLeaderboard(id: string, options?: {
  page?: number;
  limit?: number;
  around?: string;        // userId per centrare la vista
  forceRecalculate?: string;
}): Promise<LeaderboardResponse>

// Stima costo di ingresso
TournamentsApi.getEntryFeeEstimate(id: string): Promise<EntryFeeEstimateResponse>

// Regole torneo
TournamentsApi.getTournamentRules(id: string, format?: 'plain' | 'markdown' | 'html'): Promise<TournamentRulesResponse>

// Join torneo
TournamentsApi.joinTournament(id: string, joinData?: JoinTournamentDto): Promise<JoinTournamentResponse>

// Leave torneo
TournamentsApi.leaveTournament(id: string): Promise<Tournament>

// Tornei per slug
TournamentsApi.getTournamentsBySlug(slug: string): Promise<Tournament[]>

// Full details (chiamata combinata ottimizzata)
TournamentsApi.getFullTournamentDetails(id: string, options: TournamentFullDetailsQueryDto): Promise<TournamentFullDetailsResponseDto>

// Batch leaderboards (ottimizzata per più tornei)
TournamentsApi.getBatchLeaderboards(tournamentIds: string[], limit?: number): Promise<BatchLeaderboardsResponseDto>
```

---

## Tipi e Interfacce

### Tournament (Principale)

```typescript
interface Tournament {
  id: string;
  title: string;
  slug?: string;
  description?: string;
  image?: string;
  status: TournamentStatus;           // 'ACTIVE' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'
  
  // Date
  startDate: Date;
  endDate: Date;
  registrationStartDate?: Date;
  registrationEndDate?: Date;
  
  // Partecipanti
  currentParticipants: number;
  maxParticipants?: number;
  minParticipants?: number;
  
  // Configurazione gioco
  victoryMechanic: VictoryMechanic;   // 'HIGHEST_SCORE' | 'LOWEST_SCORE' | 'MOST_WINS' | etc.
  entryMethod: EntryMethod;           // 'FREE' | 'GOLD_COINS' | 'SWEEP_COINS' | 'MIXED'
  betCurrency?: BetCurrency;          // 'GC' (Gold Coins) | 'FC' (Sweep/Free Coins)
  
  // Restrizioni giochi
  gameRestriction: GameRestriction;
  
  // Premi
  prizeStructure?: PrizeStructure[];
  prizePoolSummary?: PrizePoolSummary;
  
  // Requisiti di ingresso
  entryRequirement?: {
    minimumVipLevelId?: string;
    maximumVipLevelId?: string;
  };
  
  // Campi utente (aggiunti dal backend quando autenticati)
  isParticipating?: boolean;          // L'utente sta partecipando?
  isEligible?: boolean;               // L'utente può partecipare?
  eligibilityReasons?: string[];      // Motivi se non eleggibile
  userRank?: number | null;           // Posizione utente in classifica
  userScore?: number | null;          // Punteggio utente
  
  // Embedded data (opzionale, dipende da query params)
  leaderboard?: EmbeddedLeaderboard;
  entryFee?: EntryFeeEstimateResponse;
  games?: GamesByIdsResponseDto[];
}
```

### TournamentStatus

```typescript
enum TournamentStatus {
  ACTIVE = 'ACTIVE',        // Torneo in corso
  SCHEDULED = 'SCHEDULED',  // Programmato (coming soon)
  COMPLETED = 'COMPLETED',  // Terminato
  CANCELLED = 'CANCELLED',  // Annullato
}
```

### VictoryMechanic

```typescript
enum VictoryMechanic {
  HIGHEST_SCORE = 'HIGHEST_SCORE',
  LOWEST_SCORE = 'LOWEST_SCORE',
  MOST_WINS = 'MOST_WINS',
  MOST_ROUNDS = 'MOST_ROUNDS',
  HIGHEST_MULTIPLIER = 'HIGHEST_MULTIPLIER',
  TOTAL_WAGERED = 'TOTAL_WAGERED',
  // ... altri
}
```

### EntryMethod

```typescript
enum EntryMethod {
  FREE = 'FREE',
  GOLD_COINS = 'GOLD_COINS',
  SWEEP_COINS = 'SWEEP_COINS',
  MIXED = 'MIXED',
}
```

### GameRestriction

```typescript
interface GameRestriction {
  type: GameRestrictionType;
  gameIds?: string[];              // Per SINGLE_GAME o CUSTOM_SELECTION
  categoryIds?: string[];          // Per CATEGORY
  excludedGameIds?: string[];      // Giochi esclusi
  games?: GamesByIdsResponseDto[]; // Dettagli giochi (se inclusi)
}

enum GameRestrictionType {
  SINGLE_GAME = 'SINGLE_GAME',
  CUSTOM_SELECTION = 'CUSTOM_SELECTION',
  CATEGORY = 'CATEGORY',
  ALL_GAMES = 'ALL_GAMES',
}
```

### LeaderboardResponse

```typescript
interface LeaderboardResponse {
  data: LeaderboardEntry[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  userPosition?: {
    rank: number;
    score: number;
    userId: string;
  };
  summary: {
    totalParticipants: number;
    activeParticipants: number;
    averageScore: number;
    topScore: number;
    prizesDistributed: number;
    totalPrizeValue: number;
  };
}

interface LeaderboardEntry {
  userId: string;
  username: string;
  currentScore: number;
  currentRank: number;
  gameSessionsCount: number;
  joinedAt: Date;
  lastActivityAt: Date | null;
  performanceData: Record<string, unknown>;
  badges: string[];
  vipLevel: number;
}
```

### EntryFeeEstimateResponse

```typescript
interface EntryFeeEstimateResponse {
  requiresPayment: boolean;
  breakdown: {
    goldCoins?: number;
    sweepCoins?: number;
  };
  userBalance?: {
    goldCoins: number;
    sweepCoins: number;
  };
  canAfford?: boolean;
}
```

### PrizeStructure

```typescript
interface PrizeStructure {
  positionMin: number;
  positionMax: number;
  rewards: TournamentReward;
}

interface TournamentReward {
  goldCoins?: number;
  sweepCoins?: number;
  vipPointsBonus?: number;
  spinWheelRewards?: SpinWheelReward[];
  gameAccessRewards?: GameAccessReward[];
}
```

### JoinTournamentDto

```typescript
interface JoinTournamentDto {
  entryPayment?: {
    goldCoins?: number;
    sweepCoins?: number;
  };
}
```

---

## Flusso di Integrazione

### 1. Caricamento Tornei

```typescript
// Esempio: Caricare tornei attivi con leaderboard
async function loadActiveTournaments() {
  const response = await TournamentsApi.getAvailableTournaments({
    status: TournamentStatus.ACTIVE,
    page: 1,
    limit: 50,
    includeLeaderboard: true,
    leaderboardSize: 3,
    includeEntryFees: true,
    includeGames: true,
  });
  
  return response.data;
}
```

### 2. Gestione Tab (Active / Coming Soon / Finished)

```typescript
// Pattern consigliato: caricare per tab separatamente
const [activeTab, setActiveTab] = useState<'active' | 'coming' | 'finished'>('active');
const [tournaments, setTournaments] = useState<Record<string, Tournament[]>>({});
const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());

useEffect(() => {
  async function fetchForTab() {
    if (loadedTabs.has(activeTab)) return; // Cache hit
    
    const statusMap = {
      active: TournamentStatus.ACTIVE,
      coming: TournamentStatus.SCHEDULED,
      finished: TournamentStatus.COMPLETED,
    };
    
    const response = await TournamentsApi.getAvailableTournaments({
      status: statusMap[activeTab],
      page: 1,
      limit: activeTab === 'finished' ? 3 : 50, // Paginated per finished
      includeLeaderboard: activeTab !== 'coming',
      leaderboardSize: activeTab === 'finished' ? 10 : 3,
      includeEntryFees: activeTab !== 'finished',
    });
    
    setTournaments(prev => ({ ...prev, [activeTab]: response.data }));
    setLoadedTabs(prev => new Set(prev).add(activeTab));
  }
  
  fetchForTab();
}, [activeTab]);
```

### 3. Join Tournament Flow

```typescript
async function handleJoinTournament(tournamentId: string) {
  // 1. Recupera stima costo
  const entryFee = await TournamentsApi.getEntryFeeEstimate(tournamentId);
  
  // 2. Mostra dialog di conferma con costi
  if (!await showConfirmationDialog(entryFee)) return;
  
  // 3. Esegui join
  const joinData: JoinTournamentDto = {
    entryPayment: {
      goldCoins: entryFee.breakdown.goldCoins || 0,
      sweepCoins: entryFee.breakdown.sweepCoins || 0,
    }
  };
  
  try {
    await TournamentsApi.joinTournament(tournamentId, joinData);
    showSuccessNotification('Successfully joined tournament!');
    
    // 4. Invalida cache e ricarica
    invalidateTournamentsCache();
  } catch (error) {
    handleJoinError(error);
  }
}

function handleJoinError(error: Error) {
  const message = error.message;
  
  if (message === "Tournament is not accepting participants") {
    showError("Tournament is not accepting participants anymore");
  } else if (message.includes("insufficient")) {
    showError("Insufficient funds to join this tournament");
  } else if (message.includes("already joined")) {
    showError("You are already participating in this tournament");
  } else if (message.includes("tournament full")) {
    showError("Tournament is full, cannot join");
  } else {
    showError("Failed to join tournament. Please try again.");
  }
}
```

### 4. Verifiche VIP Level

```typescript
function checkVipRequirements(
  tournament: Tournament,
  userVipLevelId: string,
  vipLevels: VipLevel[]
) {
  const entryReq = tournament.entryRequirement;
  if (!entryReq || (!entryReq.minimumVipLevelId && !entryReq.maximumVipLevelId)) {
    return { meetsRequirements: true, requiredRange: null };
  }
  
  const userVipIndex = vipLevels.findIndex(level => level.id === userVipLevelId);
  if (userVipIndex === -1) {
    return { meetsRequirements: false, requiredRange: entryReq };
  }
  
  let meetsMin = true;
  let meetsMax = true;
  
  if (entryReq.minimumVipLevelId) {
    const minIndex = vipLevels.findIndex(l => l.id === entryReq.minimumVipLevelId);
    if (minIndex !== -1) meetsMin = userVipIndex >= minIndex;
  }
  
  if (entryReq.maximumVipLevelId) {
    const maxIndex = vipLevels.findIndex(l => l.id === entryReq.maximumVipLevelId);
    if (maxIndex !== -1) meetsMax = userVipIndex <= maxIndex;
  }
  
  return {
    meetsRequirements: meetsMin && meetsMax,
    requiredRange: entryReq,
  };
}
```

### 5. Deep Linking a Tornei Specifici

```typescript
// URL: /tournaments?highlight=<tournamentId>

function TournamentsPage() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get('highlight');
  
  useEffect(() => {
    if (highlightId) {
      // Pre-fetch tutti i tab per trovare il torneo
      Promise.all([
        fetchTournaments(TournamentStatus.ACTIVE),
        fetchTournaments(TournamentStatus.SCHEDULED),
        fetchTournaments(TournamentStatus.COMPLETED),
      ]).then(([active, coming, finished]) => {
        // Trova in quale tab è il torneo
        if (active.find(t => t.id === highlightId)) setActiveTab('active');
        else if (coming.find(t => t.id === highlightId)) setActiveTab('coming');
        else if (finished.find(t => t.id === highlightId)) setActiveTab('finished');
        
        // Scroll al torneo dopo un delay
        setTimeout(() => {
          document.getElementById(`tournament-${highlightId}`)?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
        }, 500);
      });
    }
  }, [highlightId]);
}
```

---

## Componenti UI

### Tournament Card

Componente principale per visualizzare un torneo:

```typescript
interface TournamentCardProps {
  tournament: Tournament;
  leaderboard?: LeaderboardResponse;
  isUserJoined: boolean;
  onJoinTournament: (id: string, joinData?: JoinTournamentDto) => Promise<void>;
  isHighlighted?: boolean;
}
```

**Elementi da visualizzare:**

1. **Header Image** - `tournament.image`
2. **Badge Status** - LIVE NOW / STARTS IN X / COMPLETED
3. **Player Count** - `${currentParticipants}${maxParticipants ? ` / ${maxParticipants}` : ''}`
4. **Entry Type Badge** - Free / GC / SC / Mixed
5. **Title** - `tournament.title`
6. **Victory Mechanic** - `tournament.victoryMechanic` (formattato)
7. **SC Play Only indicator** - se `tournament.betCurrency === 'FC'`
8. **Prize Pool Display** - Basato su `prizePoolSummary`
9. **Join Button** - Stato: JOIN / JOINING... / ALREADY JOINED
10. **Entry Fee Pill** - Se richiede pagamento
11. **Games Dropdown** - Lista giochi validi
12. **Details Dropdown** - Regole e info aggiuntive
13. **Leaderboard** - Top 3 + posizione utente

### Leaderboard Display

```typescript
interface LeaderboardDisplayProps {
  leaders: LeaderboardEntry[];
  userPosition?: { rank: number; score: number; userId: string };
  currentUserId?: string;
  prizeStructure?: PrizeStructure[];
}
```

**Logica display posizione utente:**
- Mostra sempre top 3
- Se utente partecipa ma non è nei top 3, mostra la sua posizione sotto
- Per tornei COMPLETED, mostra posizione utente se ha partecipato (anche se non sta più partecipando)

### Time Display

```typescript
// Per tornei ACTIVE
function getTimeLeftLabel(endDate: Date): string {
  return formatDistanceToNow(endDate, { addSuffix: true });
  // Output: "ends in 2 hours" / "ends in 3 days"
}

// Per tornei SCHEDULED
function getStartsInLabel(startDate: Date): string {
  return `STARTS ${formatDistanceToNow(startDate, { addSuffix: true })}`;
  // Output: "STARTS in 5 hours"
}
```

---

## Gestione dello Stato

### Pattern Consigliato

```typescript
// Hook custom per gestire lo stato dei tornei
function useTournaments() {
  // Tornei per tab
  const [activeTournaments, setActiveTournaments] = useState<Tournament[]>([]);
  const [comingTournaments, setComingTournaments] = useState<Tournament[]>([]);
  const [finishedTournaments, setFinishedTournaments] = useState<Tournament[]>([]);
  
  // Pagination per finished (infinite scroll)
  const [finishedPage, setFinishedPage] = useState(1);
  const [finishedHasMore, setFinishedHasMore] = useState(true);
  
  // Cache
  const [leaderboards, setLeaderboards] = useState<Record<string, LeaderboardResponse>>({});
  const [entryFees, setEntryFees] = useState<Record<string, EntryFeeEstimateResponse>>({});
  const [rules, setRules] = useState<Record<string, TournamentRulesResponse>>({});
  const [gamesCache, setGamesCache] = useState<Record<string, Game>>({});
  
  // Loading states
  const [isLoadingTab, setIsLoadingTab] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Tab cache per evitare re-fetch
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());
  
  // Filtri
  const [scPlayOnly, setScPlayOnly] = useState(false);
  
  // ... implementazione
}
```

### Infinite Scroll per Finished

```typescript
// Sentinel element + IntersectionObserver
useEffect(() => {
  if (activeTab !== 'finished' || !finishedHasMore) return;
  
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !isLoadingMore) {
        loadMoreFinished();
      }
    },
    { threshold: 0, rootMargin: '1500px' } // Pre-load 1500px prima
  );
  
  if (sentinelRef.current) {
    observer.observe(sentinelRef.current);
  }
  
  return () => observer.disconnect();
}, [activeTab, finishedHasMore, isLoadingMore]);
```

### Invalidazione Cache

```typescript
function invalidateTournamentsCache() {
  // Svuota loadedTabs per forzare re-fetch
  setLoadedTabs(new Set());
  
  // Svuota liste
  setActiveTournaments([]);
  setComingTournaments([]);
  setFinishedTournaments([]);
  
  // Reset pagination
  setFinishedPage(1);
  setFinishedHasMore(true);
}
```

---

## Best Practices

### 1. Ottimizzazione API Calls

```typescript
// ❌ EVITARE: Chiamate separate per ogni dato
await getTournamentDetails(id);
await getLeaderboard(id);
await getEntryFee(id);
await getRules(id);

// ✅ PREFERIRE: Chiamata combinata
await TournamentsApi.getFullTournamentDetails(id, {
  includeLeaderboard: true,
  leaderboardLimit: 10,
  includeRules: true,
  includeEntryFee: true,
  includePreview: true,
  includeMyStatus: true,
  includeGames: true,
});

// ✅ PREFERIRE: Batch per più tornei
await TournamentsApi.getBatchLeaderboards(['id1', 'id2', 'id3'], 3);
```

### 2. Usare i Dati Embedded

Il backend può includere dati nelle risposte dei tornei:

```typescript
// Leaderboard embedded nella risposta torneo
const tournament = await fetchTournament();

// ✅ Usa embedded se disponibile
const leaderboard = tournament.leaderboard 
  ? convertEmbeddedLeaderboard(tournament.leaderboard, tournament)
  : await fetchLeaderboardSeparately(tournament.id);

// ✅ Entry fee embedded
const entryFee = tournament.entryFee || await fetchEntryFee(tournament.id);

// ✅ Games embedded
const games = tournament.gameRestriction?.games || await fetchGames(tournament.gameRestriction?.gameIds);
```

### 3. Gestire isParticipating dal Backend

```typescript
// Il campo isParticipating viene aggiunto dal backend
// Non serve chiamare getMyTournamentStatus() separatamente

function isUserJoined(tournament: Tournament): boolean {
  return tournament.isParticipating === true;
}
```

### 4. Tab Cache con Filtri

```typescript
// Includere filtro nella chiave cache
const cacheKey = `${activeTab}-${scPlayOnly ? 'sc' : 'any'}`;

if (loadedTabs.has(cacheKey)) {
  return; // Cache hit
}

// Quando cambia filtro, invalidare cache
const handleFilterChange = (newScPlayOnly: boolean) => {
  setScPlayOnly(newScPlayOnly);
  setLoadedTabs(new Set()); // Invalida tutto
};
```

### 5. Gestione Eventi Custom

```typescript
// Chiudere dialogs quando l'utente entra in un gioco
useEffect(() => {
  const handleClosePanels = () => {
    setJoinDialogOpen(false);
    setDetailsDialogOpen(false);
  };
  
  window.addEventListener('zunado:close-panels', handleClosePanels);
  return () => window.removeEventListener('zunado:close-panels', handleClosePanels);
}, []);

// Trigger da un altro componente
window.dispatchEvent(new CustomEvent('zunado:close-panels'));
```

### 6. Formattazione Numeri

```typescript
function formatNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1) + 'M';
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(num % 1_000 === 0 ? 0 : 1) + 'k';
  }
  return num.toString();
}

// 1000 -> "1k"
// 1500 -> "1.5k"
// 500000 -> "500k"
// 1000000 -> "1M"
```

---

## Autenticazione

Tutte le chiamate API richiedono autenticazione. Usare l'SDK CoreBridge che gestisce automaticamente i token:

```typescript
import { APIClient, TournamentsApi } from 'corebridge';

// APIClient gestisce automaticamente l'autenticazione
// Le chiamate richiedono che l'utente sia loggato

// Per chiamate custom:
const response = await APIClient.request('/api/v1/tournaments/custom-endpoint', {
  method: 'GET',
  requiresAuth: true,
});
```

---

## Esempio Completo di Integrazione

```typescript
// TournamentsPanel.tsx - Versione semplificata

export function TournamentsPanel() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'active' | 'coming' | 'finished'>('active');
  const [tournaments, setTournaments] = useState<Record<string, Tournament[]>>({
    active: [],
    coming: [],
    finished: [],
  });
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  
  // Fetch per tab
  useEffect(() => {
    if (loadedTabs.has(activeTab)) return;
    
    async function fetch() {
      setIsLoading(true);
      try {
        const statusMap = {
          active: TournamentStatus.ACTIVE,
          coming: TournamentStatus.SCHEDULED,
          finished: TournamentStatus.COMPLETED,
        };
        
        const response = await TournamentsApi.getAvailableTournaments({
          status: statusMap[activeTab],
          page: 1,
          limit: 50,
          includeLeaderboard: activeTab !== 'coming',
          leaderboardSize: activeTab === 'finished' ? 10 : 3,
          includeEntryFees: true,
          includeGames: true,
        });
        
        setTournaments(prev => ({
          ...prev,
          [activeTab]: response.data,
        }));
        setLoadedTabs(prev => new Set(prev).add(activeTab));
      } finally {
        setIsLoading(false);
      }
    }
    
    fetch();
  }, [activeTab, loadedTabs]);
  
  // Join handler
  const handleJoin = async (tournamentId: string, joinData?: JoinTournamentDto) => {
    await TournamentsApi.joinTournament(tournamentId, joinData);
    // Invalida cache
    setLoadedTabs(new Set());
    setTournaments({ active: [], coming: [], finished: [] });
  };
  
  return (
    <div>
      {/* Tabs */}
      <div className="tabs">
        <button onClick={() => setActiveTab('active')}>Active</button>
        <button onClick={() => setActiveTab('coming')}>Coming Soon</button>
        <button onClick={() => setActiveTab('finished')}>Finished</button>
      </div>
      
      {/* Content */}
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid">
          {tournaments[activeTab].map(tournament => (
            <TournamentCard
              key={tournament.id}
              tournament={tournament}
              isUserJoined={tournament.isParticipating === true}
              onJoinTournament={handleJoin}
            />
          ))}
          {tournaments[activeTab].length === 0 && (
            <div>No tournaments available</div>
          )}
        </div>
      )}
    </div>
  );
}
```

---

## Note Finali

- La SDK CoreBridge deve essere configurata con l'URL del backend
- Tutti gli endpoint richiedono autenticazione
- I campi `isParticipating`, `userRank`, `userScore` sono aggiunti dal backend solo per utenti autenticati
- Per performance ottimali, usare sempre i parametri `include*` nelle query
- Il sistema supporta deep linking via URL param `highlight=<tournamentId>`
