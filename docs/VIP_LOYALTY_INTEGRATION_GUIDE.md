# VIP Loyalty System Integration Guide

Guida completa per integrare il sistema VIP/Loyalty su un frontend differente.

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [Struttura Gerarchica](#struttura-gerarchica)
3. [API Endpoints](#api-endpoints)
4. [Tipi e Interfacce](#tipi-e-interfacce)
5. [Flusso di Integrazione](#flusso-di-integrazione)
6. [Calcolo Punti e Progressione](#calcolo-punti-e-progressione)
7. [Componenti UI](#componenti-ui)
8. [Gestione dello Stato](#gestione-dello-stato)
9. [Vista Pubblica vs Autenticata](#vista-pubblica-vs-autenticata)
10. [Best Practices](#best-practices)

---

## Panoramica del Sistema

Il sistema VIP/Loyalty permette agli utenti di accumulare punti ("Space Gems") giocando e partecipando ad attività sulla piattaforma. I punti determinano il livello VIP dell'utente, che sblocca benefici esclusivi.

### Architettura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend UI   │────▶│    CoreBridge   │────▶│   Backend API   │
│  (Loyalty Page) │     │    VIP APIs     │     │  (VIP Service)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │
         ▼
┌─────────────────┐
│   Redux Store   │
│   (VIP Cache)   │
└─────────────────┘
```

### Fonti di Punti VIP

Gli utenti accumulano punti ("Space Gems") attraverso:
- Giocando ai giochi
- Partecipando a tornei (Galactic Clashes)
- Missioni speciali
- Acquisto di pacchetti coin speciali
- Referral (invita un amico)
- Drop speciali

**Nota importante**: I punti scadono dopo **90 giorni di inattività**.

---

## Struttura Gerarchica

Il sistema VIP ha una struttura a **due livelli**:

```
VIP Levels (Livelli Principali)
├── Star Seeker
│   ├── Sublevel 1 (0 punti)
│   ├── Sublevel 2 (1000 punti)
│   └── Sublevel 3 (2500 punti)
├── Nova Explorer
│   ├── Sublevel 1 (5000 punti)
│   ├── Sublevel 2 (7500 punti)
│   └── Sublevel 3 (10000 punti)
├── Cosmic Voyager
│   └── ...
└── ... altri livelli
```

### VIP Levels
- Categorie principali del programma VIP
- Ogni livello ha benefici specifici (giochi esclusivi, bonus, ecc.)
- Possono avere un'immagine/badge distintivo

### VIP Sublevels
- Sottolivelli all'interno di ogni VIP Level
- Definiti da soglie di punti (`requiredPoints`)
- Permettono progressione graduale all'interno di un livello

---

## API Endpoints

### Dati Pubblici (No Auth Required)

```typescript
// GET tutti i livelli VIP
VipLevelsApi.findAll({ includeHidden: true }): Promise<{
  data: VipLevelResponseDto[];
}>

// GET tutti i sublevels pubblici
VipSublevelsApi.getVipSublevelsPublic(): Promise<VipSublevelResponseDto[]>
```

### Dati Utente (Auth Required)

```typescript
// GET sublevels dell'utente con progress calcolato
VipSublevelsApi.getMyVipSublevel(): Promise<VipSublevel[]>

// GET giochi VIP sbloccati per l'utente
VipGamesApi.getMyVipGames(): Promise<VipGameResponseDto[]>

// GET ricompense giochi dell'utente
UserRewardsApi.getMyGameRewards(): Promise<GameRewardResponseDto[]>
```

### Dati dal Profilo Utente

I punti VIP e il livello corrente sono inclusi nel profilo utente:

```typescript
// Disponibili da UserData (CoreBridge)
user.getUserPoints(): string | null     // Punti totali
user.getVipLevelId(): string | null     // ID del livello VIP
user.getVipLevelName(): string | null   // Nome del livello VIP
user.getVipSublevel(): VipSublevelResponseDto | null
user.getNextSubLevel(): VipSublevelResponseDto | null
```

---

## Tipi e Interfacce

### VipLevelResponseDto

Rappresenta un livello VIP principale:

```typescript
interface VipLevelResponseDto {
  id: string;
  name: string;
  description?: string;
  image?: string;           // URL immagine/badge del livello
  hidden?: boolean;         // Se true, non visibile pubblicamente
  order?: number;           // Ordine di visualizzazione
  benefits?: VipBenefit[];  // Benefici del livello
  minPoints?: number;       // Punti minimi per questo livello
  maxPoints?: number;       // Punti massimi (prima del prossimo livello)
}

interface VipBenefit {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  type?: string;            // 'BONUS' | 'GAME_ACCESS' | 'MULTIPLIER' | etc.
  value?: number | string;
}
```

### VipSublevelResponseDto

Rappresenta un sublevel (dati pubblici):

```typescript
interface VipSublevelResponseDto {
  id: string;
  vip: string;              // ID del VIP Level parent
  name: string;
  requiredPoints: string;   // Punti richiesti per raggiungere questo sublevel
  image?: string;           // URL immagine/badge del sublevel
  order?: number;
}
```

### VipSublevel (Dati Utente con Progress)

Sublevel con calcoli specifici per l'utente:

```typescript
interface VipSublevel {
  id: string;
  vip: string;              // ID del VIP Level parent
  name: string;
  requiredPoints: string;   // Punti richiesti
  image: string;
  currentPoints: string;    // Punti correnti dell'utente
  progress: number;         // Progresso 0-1 (calcolato dal backend)
  achieved: boolean;        // true se raggiunto
  current: boolean;         // true se è il sublevel corrente
}
```

### VipGameResponseDto

Gioco VIP sbloccato:

```typescript
interface VipGameResponseDto {
  id: string;
  vipLevelId: string;
  gameId: string;
  gameName?: string;
  game_data?: {
    id: string;
    guid: string;
    name: string;
    image?: string;
    // ... altri dati gioco
  };
}
```

### GameRewardResponseDto

Ricompensa gioco:

```typescript
interface GameRewardResponseDto {
  id: string;
  userId: string;
  rewardType: string;
  rewardData: unknown;
  redeemedAt?: Date;
  expiresAt?: Date;
  sourceType?: string;
  sourceId?: string;
}
```

---

## Flusso di Integrazione

### 1. Caricamento Dati Pubblici (All'avvio App)

```typescript
// Caricare all'avvio dell'applicazione (una volta sola)
async function loadPublicVipData() {
  const [levelsResponse, allSublevelsResponse] = await Promise.all([
    VipLevelsApi.findAll({ includeHidden: true }),
    VipSublevelsApi.getVipSublevelsPublic()
  ]);
  
  // Filtra livelli validi e visibili
  const validLevels = levelsResponse.data.filter(level => level.name !== null);
  const visibleLevels = validLevels.filter(level => !level.hidden);
  
  return {
    vipLevels: visibleLevels,
    allVipSublevels: allSublevelsResponse,
  };
}
```

### 2. Caricamento Dati Utente (Dopo Login)

```typescript
// Caricare dopo che l'utente effettua il login
async function loadUserVipData() {
  const [sublevelsResponse, gamesResponse, gameRewardsResponse] = await Promise.all([
    VipSublevelsApi.getMyVipSublevel(),
    VipGamesApi.getMyVipGames(),
    UserRewardsApi.getMyGameRewards()
  ]);
  
  return {
    vipSublevels: sublevelsResponse || [],    // Con progress calcolato
    vipGames: gamesResponse || [],
    gameRewards: gameRewardsResponse || [],
  };
}
```

### 3. Estrazione Dati dal Profilo Utente

```typescript
// Dal profilo utente (UserData)
function extractUserVipInfo(user: UserData) {
  return {
    userPoints: parseInt(user.getUserPoints() || '0', 10),
    vipLevelId: user.getVipLevelId(),
    vipLevelName: user.getVipLevelName(),
    currentSublevel: user.getVipSublevel(),
    nextSublevel: user.getNextSubLevel(),
  };
}
```

---

## Calcolo Punti e Progressione

### Valori Calcolati nel Frontend

```typescript
function useVipCalculations(user: UserData, vipSublevels: VipSublevel[]) {
  // 1. Punti correnti dell'utente
  const currentUserPoints = useMemo(() => {
    const points = user?.getUserPoints();
    if (!points) return 0;
    const parsed = parseInt(points, 10);
    return isNaN(parsed) ? 0 : parsed;
  }, [user]);

  // 2. Nome livello VIP corrente
  const currentVipLevel = useMemo(() =>
    user?.getVipLevelName() || "VIP",
    [user]
  );

  // 3. Sublevel corrente (quello con current: true)
  const currentSublevel = useMemo(() =>
    vipSublevels.find(sub => sub.current),
    [vipSublevels]
  );

  // 4. Nome sublevel corrente
  const currentSublevelName = useMemo(() =>
    currentSublevel?.name || user?.getVipLevelName() || "VIP",
    [currentSublevel, user]
  );

  // 5. Prossimo sublevel (primo non ancora raggiunto)
  const nextSublevel = useMemo(() =>
    vipSublevels.find(sub => !sub.achieved),
    [vipSublevels]
  );

  // 6. Punti mancanti per il prossimo livello
  const pointsToNextLevel = useMemo(() => {
    if (!nextSublevel?.requiredPoints) return 0;
    const required = parseInt(nextSublevel.requiredPoints, 10);
    if (isNaN(required)) return 0;
    return Math.max(0, required - currentUserPoints);
  }, [nextSublevel, currentUserPoints]);

  // 7. Indice del rank corrente nella lista livelli
  const currentRankIndex = useMemo(() =>
    vipLevels.findIndex(level => level.name === currentVipLevel),
    [vipLevels, currentVipLevel]
  );

  // 8. Immagine del livello corrente
  const currentLevelImage = useMemo(() =>
    currentSublevel?.image || currentLevelData?.image || "",
    [currentSublevel, currentLevelData]
  );

  return {
    currentUserPoints,
    currentVipLevel,
    currentSublevel,
    currentSublevelName,
    nextSublevel,
    pointsToNextLevel,
    currentRankIndex,
    currentLevelImage,
  };
}
```

### Flusso di Calcolo

```
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND                                  │
├─────────────────────────────────────────────────────────────────┤
│ 1. User.userPoints - punti totali dell'utente                   │
│ 2. User.vipLevelId/vipLevelName - livello VIP assegnato         │
│ 3. VipSublevelsApi.getMyVipSublevel() restituisce:              │
│    - Lista sublevels con progress, achieved, current calcolati  │
│    - Il backend fa il match punti ↔ soglie                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND                                 │
├─────────────────────────────────────────────────────────────────┤
│ 1. Trova sublevel corrente: vipSublevels.find(s => s.current)   │
│ 2. Trova prossimo: vipSublevels.find(s => !s.achieved)          │
│ 3. Calcola punti mancanti: nextSublevel.requiredPoints - points │
│ 4. Visualizza progressione UI                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Componenti UI

### Pagina Loyalty Principale

Sezioni tipiche:

1. **Current VIP Status** - Badge, nome livello, punti correnti
2. **VIP Progression** - Barra/timeline progressione tra sublevels
3. **VIP Benefits** - Lista benefici del livello corrente
4. **VIP Games** - Giochi esclusivi sbloccati
5. **All VIP Ranks** - Griglia di tutti i livelli disponibili
6. **How to Get Started** - Guida per nuovi utenti

### VipProgressionSection

```typescript
interface VipProgressionSectionProps {
  currentSublevelName: string;
  currentUserPoints: number;
  nextSublevel: VipSublevel | undefined;
  pointsToNextLevel: number;
  vipSublevels: VipSublevel[];
  onPlayToLevelUp: () => void;
  isPublicView?: boolean;
}
```

**Elementi da visualizzare:**

1. **Current/Next Level Header**
   - Rank corrente e prossimo
   - Progress: `{currentPoints} / {nextSublevel.requiredPoints} Space Gems`

2. **Timeline/Progress Bar**
   - Marker per ogni sublevel
   - Linea tratteggiata di connessione
   - Marker corrente evidenziato (pulsante)
   - Marker raggiunti vs futuri con colori diversi

3. **How to Collect Points**
   - Lista attività che danno punti
   - CTA per giocare

### VipRanksGrid

Griglia di tutti i livelli VIP:

```typescript
interface VipRanksGridProps {
  vipStatuses: VipLevelResponseDto[];
  allVipSublevels: VipSublevelResponseDto[];
  currentRankIndex?: number;  // undefined per public view
}
```

### VipBenefitsSection

Mostra i benefici del livello corrente:

```typescript
interface VipBenefitsSectionProps {
  currentLevelData: VipLevelResponseDto | undefined;
  isPublicView?: boolean;
}
```

---

## Gestione dello Stato

### Redux Store Structure

```typescript
interface VipState {
  // Dati Pubblici (disponibili a tutti)
  vipLevels: VipLevelResponseDto[];
  allVipSublevels: VipSublevelResponseDto[];
  
  // Dati Utente (solo quando autenticati)
  vipSublevels: VipSublevel[];      // Con progress calcolato
  vipGames: VipGameResponseDto[];
  gameRewards: GameRewardResponseDto[];
  
  // Loading states
  publicDataLoaded: boolean;
  userDataLoaded: boolean;
  isLoading: boolean;
  isFirstLoad: boolean;             // true solo al primo caricamento
  error: string | null;
  
  // Cache timestamp
  lastUpdated: string | null;
}
```

### Actions

```typescript
// Dati pubblici
setPublicVipData({ vipLevels, allVipSublevels })

// Dati utente
setUserVipData({ vipSublevels, vipGames, gameRewards })

// Cleanup
clearUserVipData()  // Al logout
resetVipData()      // Reset completo

// Loading
setVipLoading(boolean)
setVipError(string | null)
```

### Selectors

```typescript
// Dati
selectVipLevels(state)
selectAllVipSublevels(state)
selectVipSublevels(state)
selectVipGames(state)
selectGameRewards(state)

// Stati
selectVipLoading(state)
selectVipError(state)
selectVipPublicDataLoaded(state)
selectVipUserDataLoaded(state)

// Computed
selectVipShouldShowLoading(state)  // isLoading && isFirstLoad
```

### Pattern di Caricamento

```typescript
// AuthProviderWrapper o equivalente

// 1. All'avvio app: carica dati pubblici
useEffect(() => {
  loadPublicVipData().then(data => {
    dispatch(setPublicVipData(data));
  });
}, []);

// 2. Al login: carica dati utente
const handleUserChange = useCallback((user: UserData | null) => {
  if (user) {
    loadUserVipData().then(data => {
      dispatch(setUserVipData(data));
    });
  } else {
    dispatch(clearUserVipData());
  }
}, []);
```

---

## Vista Pubblica vs Autenticata

### Dual Data Source Pattern

```typescript
function LoyaltyPage() {
  const { user } = useAuth();
  const isPublicView = !user;
  
  // Sempre chiamare hooks (React rules)
  const publicVipData = useVipPublicData();
  const authenticatedData = useHybridAuth();
  
  // Scegliere source in base ad auth
  const vipData = isPublicView ? {
    // Vista pubblica: dati pubblici + mock
    vipStatuses: publicVipData.vipStatuses,
    allVipSublevels: publicVipData.allVipSublevels,
    currentUserPoints: 0,
    vipSublevels: [],
    // ... altri mock
  } : authenticatedData;
}
```

### Mock Data per Public View

```typescript
// Valori mock per preview non autenticata
const mockCurrentUserPoints = 3500;
const mockCurrentSublevelName = "Star Seeker";

// Creare mock vipSublevels dal primo VIP level
const mockVipSublevels = isPublicView && allVipSublevels.length > 0
  ? allVipSublevels
      .filter(sub => sub.vip === vipStatuses[0]?.id)
      .sort((a, b) => parseInt(a.requiredPoints) - parseInt(b.requiredPoints))
      .map((sub, index) => ({
        id: sub.id,
        vip: sub.vip,
        name: sub.name,
        requiredPoints: sub.requiredPoints,
        image: sub.image,
        currentPoints: mockCurrentUserPoints.toString(),
        progress: mockCurrentUserPoints / parseInt(sub.requiredPoints),
        achieved: mockCurrentUserPoints >= parseInt(sub.requiredPoints),
        current: index === 1  // Secondo sublevel come "current"
      }))
  : vipSublevels;
```

### Visual Blur per Public View

```tsx
// Blur elementi sensibili per utenti non autenticati
<div className={isPublicView ? 'mix-blend-luminosity blur-[2px]' : ''}>
  <VipProgressionDisplay />
</div>

// CTA diverso
{isPublicView ? (
  <Button onClick={() => openAuth('login')}>
    Login to Start Ranking Up
  </Button>
) : (
  <Button onClick={() => router.push("/")}>
    Play to Level Up
  </Button>
)}
```

---

## Best Practices

### 1. Separare Dati Pubblici e Utente

```typescript
// ✅ CORRETTO: Dati pubblici caricati una volta all'avvio
useEffect(() => {
  loadPublicVipData(); // Non richiede auth
}, []);

// ✅ CORRETTO: Dati utente caricati dopo login
const handleLogin = (user) => {
  loadUserVipData(); // Richiede auth
};
```

### 2. Calcoli Progress dal Backend

```typescript
// ✅ CORRETTO: Usare progress dal backend
const currentSublevel = vipSublevels.find(s => s.current);
const nextSublevel = vipSublevels.find(s => !s.achieved);

// ❌ SBAGLIATO: Calcolare progress manualmente
const progress = currentPoints / requiredPoints; // Potenziali inconsistenze
```

### 3. Gestire Loading States

```typescript
// Mostrare skeleton SOLO al primo load senza cache
const shouldShowSkeleton = vipLoading && vipFirstLoad;

if (shouldShowSkeleton) {
  return <VipSkeleton />;
}

// Se abbiamo cache, mostrare dati cached durante refresh
```

### 4. Cache in Redux con Persistence

```typescript
// Usare redux-persist per mantenere dati VIP tra sessioni
const persistConfig = {
  key: 'vip',
  storage,
  whitelist: ['vipLevels', 'allVipSublevels', 'vipSublevels'],
};
```

### 5. Refresh Dati su User Change

```typescript
// Ricaricare VIP data quando cambiano i punti utente
const handleUserChange = (user) => {
  if (user) {
    // Aggiorna Redux con dati profilo
    dispatch(setUser(extractUserData(user)));
    
    // Ricarica VIP sublevels (potrebbero essere cambiati)
    loadUserVipData();
  }
};
```

### 6. Prevenire Errori per Non Autenticati

```typescript
// ✅ CORRETTO: Check auth prima di chiamate API
const isPublicView = !user;

if (isPublicView) {
  // Usa solo dati pubblici
  return publicVipData;
}

// Usa dati autenticati
return authenticatedData;
```

---

## Esempio Completo

```typescript
// LoyaltyClientContent.tsx - Versione semplificata

export default function LoyaltyClientContent() {
  const { user } = useAuth();
  const isPublicView = !user;
  
  // Dati pubblici (sempre disponibili)
  const { vipStatuses, allVipSublevels, vipLoading } = useVipPublicData();
  
  // Dati utente (solo se autenticato)
  const {
    currentUserPoints,
    currentSublevelName,
    nextSublevel,
    pointsToNextLevel,
    vipSublevels,
    currentLevelImage,
    currentLevelData,
    vipGames,
  } = useHybridAuth();
  
  // Mock per public view
  const displayPoints = isPublicView ? 3500 : currentUserPoints;
  const displaySublevelName = isPublicView ? "Star Seeker" : currentSublevelName;
  
  if (vipLoading) {
    return <VipSkeleton />;
  }
  
  return (
    <div>
      {/* Current Status */}
      <VipStatusCard
        sublevelName={displaySublevelName}
        points={displayPoints}
        levelImage={isPublicView ? mockLevelImage : currentLevelImage}
        isBlurred={isPublicView}
      />
      
      {/* Progression */}
      <VipProgressionSection
        currentSublevelName={displaySublevelName}
        currentUserPoints={displayPoints}
        nextSublevel={isPublicView ? mockNextSublevel : nextSublevel}
        pointsToNextLevel={isPublicView ? mockPointsToNext : pointsToNextLevel}
        vipSublevels={isPublicView ? mockSublevels : vipSublevels}
        isPublicView={isPublicView}
      />
      
      {/* Benefits */}
      <VipBenefitsSection
        currentLevelData={isPublicView ? mockLevelData : currentLevelData}
        isPublicView={isPublicView}
      />
      
      {/* VIP Games */}
      {!isPublicView && vipGames.length > 0 && (
        <VipGamesDisplay games={vipGames} />
      )}
      
      {/* All Ranks */}
      <VipRanksGrid
        vipStatuses={vipStatuses}
        allVipSublevels={allVipSublevels}
        currentRankIndex={isPublicView ? undefined : currentRankIndex}
      />
      
      {/* CTA */}
      {isPublicView ? (
        <Button onClick={() => openAuth('login')}>
          Login to Start Ranking Up
        </Button>
      ) : (
        <Button onClick={() => router.push("/")}>
          Play to Level Up
        </Button>
      )}
    </div>
  );
}
```

---

## Note Finali

- I **punti VIP sono gestiti dal backend** e inclusi nel profilo utente
- Il **calcolo del progress** (achieved, current) è fatto dal backend
- I **dati pubblici** (livelli, sublevels) sono gli stessi per tutti
- I **dati utente** includono progress personalizzato
- Per la **vista pubblica**, usare dati mock con blur visivo
- I punti **scadono dopo 90 giorni** di inattività
- Usare **Redux** per caching e persistenza tra sessioni
