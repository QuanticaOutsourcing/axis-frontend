# Spin Wheels Integration Guide

Guida completa per integrare il sistema di Spin Wheels (Ruote della Fortuna) su un frontend differente.

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [API Endpoints](#api-endpoints)
3. [Tipi e Interfacce](#tipi-e-interfacce)
4. [Flusso di Integrazione](#flusso-di-integrazione)
5. [Componenti UI](#componenti-ui)
6. [Animazione della Ruota](#animazione-della-ruota)
7. [Gestione dello Stato](#gestione-dello-stato)
8. [Eventi Custom](#eventi-custom)
9. [Best Practices](#best-practices)

---

## Panoramica del Sistema

Il sistema Spin Wheels permette agli utenti di girare ruote della fortuna per vincere premi. Le ruote possono essere ottenute come:
- Premi da tornei
- Ricompense da promozioni
- Bonus VIP
- Altre fonti configurabili dal backend

### Architettura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend UI   │────▶│    CoreBridge   │────▶│   Backend API   │
│  (SpinWheel)    │     │  SpinWheelsApi  │     │   (Spin Logic)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │
         ▼
┌─────────────────┐
│  Animazione     │
│  Client-Side    │
└─────────────────┘
```

**Nota importante**: Il risultato dello spin è determinato dal **server** (server-authoritative). L'animazione client-side serve solo per la visualizzazione.

---

## API Endpoints

### Recuperare Spin Wheels Disponibili per l'Utente

```typescript
// GET ruote disponibili per l'utente corrente
SpinWheelsApi.getUserAvailableSpinWheels(): Promise<AvailableSpinWheelDto[]>
```

### Dettagli di una Spin Wheel

```typescript
// GET dettagli completi di una ruota specifica
SpinWheelsApi.getSpinWheelById(spinWheelId: string): Promise<DetailedSpinWheelResponseDto>
```

### Eseguire uno Spin

```typescript
// POST esegui uno spin sulla ruota
SpinWheelsApi.spinWheel(spinWheelId: string): Promise<SpinResultDto>
```

---

## Tipi e Interfacce

### AvailableSpinWheelDto

Rappresenta una ruota disponibile per l'utente:

```typescript
interface AvailableSpinWheelDto {
  spinWheelId: string;
  spinWheelName?: string;
  totalSpins: number;           // Spin totali assegnati
  spinsUsed: number;            // Spin già utilizzati
  remainingSpins: number;       // Spin rimanenti
  redeemedAt?: Date;            // Quando è stata ottenuta
  expiresAt?: Date;             // Quando scade
  sourceTitle?: string;         // Fonte (es. "Tournament Win", "VIP Bonus")
  sourceId?: string;            // ID della fonte
}
```

### DetailedSpinWheelResponseDto

Dettagli completi della ruota per la visualizzazione:

```typescript
interface DetailedSpinWheelResponseDto {
  id: string;
  name: string;
  description?: string;
  
  // Assets visivi
  wheelBaseUrl?: string;        // Immagine base della ruota
  middlePartUrl?: string;       // Parte centrale rotante con wedges
  ledPattern1Url?: string;      // Pattern LED alternante 1
  ledPattern2Url?: string;      // Pattern LED alternante 2
  trianglePointerUrl?: string;  // Indicatore/puntatore
  centerImageUrl?: string;      // Immagine al centro
  backgroundUrl?: string;       // Sfondo del popup
  logoLitUrl?: string;          // Logo illuminato
  logoUnlitUrl?: string;        // Logo spento
  
  // Configurazione animazione
  startSpeed?: number;          // Velocità iniziale rotazione (deg/s)
  duration?: number;            // Durata animazione (ms)
  ledAlternationSpeed?: number; // Velocità alternanza LED (ms)
  congratulationsDelay?: number;// Delay prima del popup risultato (ms)
  logoAlternationSpeed?: number;// Velocità alternanza logo (ms)
  logoAlternationIsInstant?: boolean; // Transizione istantanea logo
  
  // Posizionamento
  wedgeRadius?: number;         // Raggio wedges
  middleImageSize?: number;     // Dimensione parte centrale
  centerImageSize?: number;     // Dimensione immagine centro
  trianglePointerOffset?: number; // Offset puntatore
  centerOffsetX?: number;       // Offset X centro
  centerOffsetY?: number;       // Offset Y centro
  
  // Wedges (spicchi della ruota)
  wedges: {
    wedges: SpinWheelWedge[];
  };
}
```

### SpinWheelWedge

Rappresenta uno spicchio della ruota:

```typescript
interface SpinWheelWedge {
  id: string;
  position: number;             // Posizione sulla ruota (0, 1, 2, ...)
  label?: string;               // Etichetta visibile
  color?: string;               // Colore dello spicchio
  imageUrl?: string;            // Immagine dello spicchio
  reward: WedgeReward;          // Premio associato
}
```

### WedgeReward

Premio associato a uno spicchio:

```typescript
interface WedgeReward {
  type: WedgeType;
  display_text?: string;        // Testo da mostrare
  description?: string;         // Descrizione dettagliata
  top_image_url?: string;       // Immagine header risultato
  cta_link?: string;            // Link CTA
  cta_text?: string;            // Testo CTA
  terms_and_conditions?: string;
  
  // Dati premio in base al type
  currencies?: {
    currency_1?: number;        // Sweep Coins (SC)
    currency_2?: number;        // Gold Coins (GC)
  };
  vip_points?: {
    amount: number;
  };
  multiplier?: {
    value: number;
    applies_to?: string;
  };
  badges?: Badge[];
  free_spins?: {
    spins: number;
    game_id?: string;
  };
  games?: GameAccess[];
  coin_packages?: CoinPackage[];
}

enum WedgeType {
  CURRENCY = 'CURRENCY',
  VIP_POINTS = 'VIP_POINTS',
  MULTIPLIER = 'MULTIPLIER',
  TRY_AGAIN = 'TRY_AGAIN',
  NO_PRIZE = 'NO_PRIZE',
  BADGES = 'BADGES',
  FREE_SPINS = 'FREE_SPINS',
  GAMES = 'GAMES',
  COIN_PACKAGES = 'COIN_PACKAGES',
}
```

### SpinResultDto

Risultato di uno spin:

```typescript
interface SpinResultDto {
  wedgeIndex: number;           // Indice dello spicchio vincente
  wedge: SpinWheelWedge;        // Dettagli dello spicchio
  reward: WedgeReward;          // Premio vinto
  remainingSpins: number;       // Spin rimanenti dopo questo
}
```

### AggregatedSpinWheel (Frontend)

Tipo aggregato usato per raggruppare spin della stessa ruota:

```typescript
interface AggregatedSpinWheel {
  spinWheelId: string;
  spinWheelName?: string;
  totalSpins: number;
  spinsUsed: number;
  remainingSpins: number;
  earliestRedeemedAt?: Date;
  earliestExpiresAt?: Date;
  sourceTitles: string[];       // Tutte le fonti degli spin
  entries: AvailableSpinWheelDto[]; // Entries originali
  
  // Arricchiti da getSpinWheelById
  backgroundUrl?: string;
  logoLitUrl?: string;
  logoUnlitUrl?: string;
  description?: string;
  logoAlternationSpeed?: number;
  logoAlternationIsInstant?: boolean;
}
```

---

## Flusso di Integrazione

### 1. Caricamento Ruote Disponibili

```typescript
// Hook per aggregare le ruote per spinWheelId
function useAggregatedSpinWheels() {
  const [data, setData] = useState<AggregatedSpinWheel[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const refresh = useCallback(async () => {
    if (!user) {
      setData([]);
      return;
    }
    
    setLoading(true);
    try {
      // 1. Recupera tutte le ruote disponibili
      const available = await SpinWheelsApi.getUserAvailableSpinWheels();
      
      // 2. Aggrega per spinWheelId
      const aggregated = aggregateBySpinWheelId(available);
      
      // 3. Arricchisci con dettagli visuali
      const uniqueIds = [...new Set(aggregated.map(g => g.spinWheelId))];
      const detailsResults = await Promise.allSettled(
        uniqueIds.map(id => SpinWheelsApi.getSpinWheelById(id))
      );
      
      // 4. Merge dettagli negli aggregati
      const enriched = aggregated.map(g => {
        const details = detailsResults.find(
          r => r.status === 'fulfilled' && r.value.id === g.spinWheelId
        );
        if (details?.status === 'fulfilled') {
          return {
            ...g,
            backgroundUrl: details.value.backgroundUrl,
            logoLitUrl: details.value.logoLitUrl,
            logoUnlitUrl: details.value.logoUnlitUrl,
            description: details.value.description,
          };
        }
        return g;
      });
      
      setData(enriched);
    } finally {
      setLoading(false);
    }
  }, [user]);

  return { data, loading, refresh };
}

// Funzione di aggregazione
function aggregateBySpinWheelId(items: AvailableSpinWheelDto[]): AggregatedSpinWheel[] {
  const groups = new Map<string, AggregatedSpinWheel>();
  
  items.forEach(item => {
    const existing = groups.get(item.spinWheelId);
    if (!existing) {
      groups.set(item.spinWheelId, {
        spinWheelId: item.spinWheelId,
        spinWheelName: item.spinWheelName,
        totalSpins: item.totalSpins || 0,
        spinsUsed: item.spinsUsed || 0,
        remainingSpins: item.remainingSpins || 0,
        earliestExpiresAt: item.expiresAt,
        sourceTitles: item.sourceTitle ? [item.sourceTitle] : [],
        entries: [item],
      });
      return;
    }
    
    // Accumula valori
    existing.totalSpins += item.totalSpins || 0;
    existing.spinsUsed += item.spinsUsed || 0;
    existing.remainingSpins += item.remainingSpins || 0;
    
    // Traccia scadenza più vicina
    if (item.expiresAt) {
      if (!existing.earliestExpiresAt || 
          new Date(item.expiresAt) < new Date(existing.earliestExpiresAt)) {
        existing.earliestExpiresAt = item.expiresAt;
      }
    }
    
    // Aggiungi fonte se nuova
    if (item.sourceTitle && !existing.sourceTitles.includes(item.sourceTitle)) {
      existing.sourceTitles.push(item.sourceTitle);
    }
    
    existing.entries.push(item);
  });
  
  // Filtra ruote senza spin rimanenti
  return Array.from(groups.values()).filter(g => g.remainingSpins > 0);
}
```

### 2. Caricamento Dettagli Ruota

```typescript
async function loadWheelDetails(spinWheelId: string) {
  const wheel = await SpinWheelsApi.getSpinWheelById(spinWheelId);
  
  // Estrai wedges
  const wedges = wheel.wedges?.wedges || [];
  
  // Estrai assets
  const assets = {
    wheelBase: wheel.wheelBaseUrl,
    middlePart: wheel.middlePartUrl,
    led1: wheel.ledPattern1Url,
    led2: wheel.ledPattern2Url,
    trianglePointer: wheel.trianglePointerUrl,
    centerImage: wheel.centerImageUrl,
    background: wheel.backgroundUrl,
    logoLit: wheel.logoLitUrl,
    logoUnlit: wheel.logoUnlitUrl,
  };
  
  // Estrai configurazione animazione
  const config = {
    startSpeed: wheel.startSpeed || 360,
    duration: wheel.duration || 3000,
    ledAlternationSpeed: wheel.ledAlternationSpeed || 500,
    congratulationsDelay: wheel.congratulationsDelay || 500,
  };
  
  return { wedges, assets, config };
}
```

### 3. Esecuzione Spin

```typescript
async function performSpin(spinWheelId: string, wedges: SpinWheelWedge[]) {
  // 1. Chiama API per ottenere risultato (server-authoritative)
  const result = await SpinWheelsApi.spinWheel(spinWheelId);
  
  // 2. Valida wedge index
  const finalWedgeIndex = Math.max(0, Math.min(wedges.length - 1, result.wedgeIndex));
  const winningWedge = wedges[finalWedgeIndex];
  
  // 3. Calcola angolo target per animazione
  const wedgeAngle = 360 / wedges.length;
  const targetWedgeStartAngle = -90 + finalWedgeIndex * wedgeAngle;
  const randomAngleWithinWedge = Math.random() * wedgeAngle;
  const targetAngleOnWheel = targetWedgeStartAngle + randomAngleWithinWedge;
  
  // 4. Calcola rotazione totale (7 giri completi + angolo finale)
  const pointerAngle = -90; // Puntatore in alto
  const destinationAngle = pointerAngle - targetAngleOnWheel;
  const currentAngle = currentRotation % 360;
  const forwardDistance = (destinationAngle - currentAngle + 360) % 360;
  const baseSpins = 7;
  const totalRotation = baseSpins * 360 + forwardDistance;
  
  return {
    targetRotation: currentRotation + totalRotation,
    winningWedge,
    result,
  };
}
```

---

## Componenti UI

### SpinWheelPlayer

Componente principale per visualizzare e interagire con la ruota:

```typescript
interface SpinWheelPlayerProps {
  spinWheelId: string;
  className?: string;
  onSpinFinished?: () => void;  // Callback dopo che l'utente chiude il popup risultato
}
```

**Elementi da implementare:**

1. **Wheel Visualization**
   - Base della ruota (`wheelBaseUrl`)
   - Parte rotante con wedges (`middlePartUrl`)
   - LED alternanti (`ledPattern1Url`, `ledPattern2Url`)
   - Puntatore (`trianglePointerUrl`)
   - Immagine centro (`centerImageUrl`)

2. **Animazione Rotazione**
   - Easing: `1 - Math.pow(1 - progress, 5)` (ease-out quintic)
   - Durata configurabile dal backend
   - requestAnimationFrame per fluidità

3. **Audio**
   - Background music (loop)
   - Button press sound
   - Wheel spinning sound
   - Win/No-win sounds

4. **Spin Button**
   - Stati: "Spin The Wheel" / "Spinning..."
   - Disabilitato durante spin o se nessun wedge

5. **Result Popup**
   - Mostra premio vinto
   - CTA configurabile
   - Chiusura manuale

### SpinWheelPopupManager

Manager per gestire il popup della ruota:

```typescript
interface SpinWheelPopupManagerProps {
  children?: React.ReactNode;
}
```

**Funzionalità:**

1. **Auto-detect ruote disponibili**: Ascolta evento custom per aprire popup
2. **Gestione multi-spin**: Tiene traccia della ruota corrente
3. **Refresh dopo spin**: Aggiorna dati dopo ogni spin
4. **Cooldown cookie**: Previene aperture ripetute

### SpinResultPopup

Popup per mostrare il risultato:

```typescript
interface SpinResultPopupProps {
  isOpen: boolean;
  onClose: () => void;
  result: SpinWheelWedge | null;
}
```

**Contenuto:**

1. **Header Image**: Win/Loss o custom (`top_image_url`)
2. **Premio**: Testo e dettagli basati su `WedgeType`
3. **Valute**: GC e SC con icone
4. **Free Spins**: Griglia del gioco associato
5. **CTA Button**: Navigazione configurabile
6. **T&C**: Termini e condizioni

---

## Animazione della Ruota

### Struttura SVG/HTML

```tsx
<div className="relative aspect-square">
  {/* SVG per base e parte rotante */}
  <svg viewBox="0 0 500 500">
    {/* Base statica */}
    <image href={wheelBaseUrl} x="0" y="0" width="500" height="500" />
    
    {/* Parte rotante */}
    <g 
      ref={wheelRef}
      style={{ 
        transformOrigin: '250px 250px',
        transform: `rotate(${rotation}deg)` 
      }}
    >
      <image 
        href={middlePartUrl} 
        x={250 - middleImageSize/2} 
        y={250 - middleImageSize/2} 
        width={middleImageSize} 
        height={middleImageSize} 
      />
    </g>
  </svg>
  
  {/* Overlay per LED e puntatore */}
  <div className="absolute inset-0 pointer-events-none">
    {/* LED alternanti */}
    {showLed1 && <img src={led1Url} className="opacity-70" style={{ mixBlendMode: 'screen' }} />}
    {showLed2 && <img src={led2Url} className="opacity-70" style={{ mixBlendMode: 'screen' }} />}
    
    {/* Puntatore */}
    <img 
      src={trianglePointerUrl} 
      className="absolute left-1/2 top-[18%] -translate-x-1/2"
      style={{ top: `calc(18% + ${trianglePointerOffset}px)` }}
    />
    
    {/* Centro */}
    <img 
      src={centerImageUrl}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ 
        width: centerImageSize,
        height: centerImageSize,
      }}
    />
  </div>
</div>
```

### Loop di Animazione

```typescript
function animateSpin(
  startRotation: number,
  targetRotation: number,
  duration: number,
  onComplete: (finalRotation: number) => void
) {
  let startTime: number | undefined;
  const wheelElement = wheelRef.current;
  
  function animate(timestamp: number) {
    if (startTime === undefined) startTime = timestamp;
    
    const elapsed = timestamp - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-out quintic per rallentamento realistico
    const easedProgress = 1 - Math.pow(1 - progress, 5);
    const currentRotation = startRotation + (targetRotation - startRotation) * easedProgress;
    
    if (wheelElement) {
      wheelElement.style.transform = `rotate(${currentRotation}deg)`;
    }
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      onComplete(targetRotation);
    }
  }
  
  requestAnimationFrame(animate);
}
```

### Alternanza LED

```typescript
// LED sempre attivi durante visualizzazione
useEffect(() => {
  const interval = setInterval(() => {
    setShowLed2(prev => !prev);
  }, ledAlternationSpeed);
  
  return () => clearInterval(interval);
}, [ledAlternationSpeed]);
```

---

## Gestione dello Stato

### Pattern Consigliato

```typescript
function useSpinWheelState(spinWheelId: string) {
  // Stati caricamento
  const [loading, setLoading] = useState(true);
  const [spinningApiCall, setSpinningApiCall] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Dati ruota
  const [wedges, setWedges] = useState<SpinWheelWedge[]>([]);
  const [assets, setAssets] = useState<WheelAssets>({});
  const [config, setConfig] = useState<WheelConfig>(defaultConfig);
  
  // Stato animazione
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [targetRotation, setTargetRotation] = useState(0);
  
  // Risultato
  const [spinResult, setSpinResult] = useState<SpinWheelWedge | null>(null);
  const [isResultPopupVisible, setIsResultPopupVisible] = useState(false);
  
  // ... implementazione
}
```

### Flusso Spin Completo

```
1. Utente preme "Spin"
   ↓
2. spinningApiCall = true
   ↓
3. API spinWheel() → risultato server
   ↓
4. Calcola targetRotation
   ↓
5. isSpinning = true, avvia animazione
   ↓
6. spinningApiCall = false
   ↓
7. Animazione completa
   ↓
8. isSpinning = false
   ↓
9. setTimeout(congratulationsDelay)
   ↓
10. isResultPopupVisible = true
    ↓
11. Utente chiude popup
    ↓
12. onSpinFinished() → refresh dati
```

---

## Eventi Custom

### Apertura Ruota da Esterno

```typescript
// Trigger apertura ruota specifica
window.dispatchEvent(new CustomEvent('zunado:spin-wheel-check', {
  detail: { 
    spinWheelId: 'abc-123',       // ID specifico
    // oppure
    promotionId: 'promo-456',     // ID promozione associata
  }
}));
```

### Eventi Emessi

```typescript
// Quando una ruota viene aperta
window.addEventListener('zunado:spin-wheel-opened', () => {
  // Ruota aperta
});

// Quando una ruota viene chiusa
window.addEventListener('zunado:spin-wheel-closed', () => {
  // Ruota chiusa
});

// Quando uno spin è completato (utente ha chiuso popup risultato)
window.addEventListener('zunado:spin-wheel-completed', (event) => {
  const { spinWheelId } = event.detail;
  // Aggiornare UI esterna se necessario
});
```

---

## Best Practices

### 1. Server-Authoritative

```typescript
// ✅ CORRETTO: Risultato dal server
const result = await SpinWheelsApi.spinWheel(spinWheelId);
const winningWedge = wedges[result.wedgeIndex];

// ❌ SBAGLIATO: Risultato casuale client-side
const randomIndex = Math.floor(Math.random() * wedges.length);
```

### 2. Gestione Errori

```typescript
async function handleSpin() {
  try {
    setSpinningApiCall(true);
    const result = await SpinWheelsApi.spinWheel(spinWheelId);
    // ... animazione
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Spin failed';
    toast.error(message);
    // Non avviare animazione
  } finally {
    setSpinningApiCall(false);
  }
}
```

### 3. Autoplay Audio Handling

```typescript
// Browser potrebbero bloccare autoplay
useEffect(() => {
  backgroundMusic.play()
    .then(() => {
      audioStarted = true;
    })
    .catch(err => {
      console.log('Autoplay blocked, will retry on user interaction');
      audioStarted = false;
    });
}, []);

// Retry su interazione utente
function handleSpinClick() {
  if (!audioStarted) {
    backgroundMusic.play().catch(() => {});
  }
  // ... resto logica spin
}
```

### 4. Cleanup Audio

```typescript
useEffect(() => {
  const audio = new Audio('/wheel/music.mp3');
  
  return () => {
    audio.pause();
    audio.currentTime = 0;
  };
}, []);
```

### 5. Cookie Cooldown

```typescript
// Evitare popup ripetuti
function closeWheel() {
  setCurrentWheel(null);
  
  // Set cooldown cookie (30 minuti)
  Cookies.set('spin_wheel_popup_closed_at', new Date().toISOString(), { 
    expires: 1, // 1 giorno
    path: '/' 
  });
}
```

### 6. Prevenire Double-Spin

```typescript
const handleSpin = async () => {
  if (isSpinning || spinningApiCall || wedges.length === 0) return;
  // ... procedi
};
```

### 7. Refresh Dopo Spin

```typescript
const handlePopupClose = () => {
  setIsResultPopupVisible(false);
  
  // Notifica componenti esterni
  window.dispatchEvent(new CustomEvent('zunado:spin-wheel-completed', {
    detail: { spinWheelId }
  }));
  
  // Refresh dati ruote
  if (onSpinFinished) {
    onSpinFinished();
  }
};
```

---

## Free Spins (Giri Gratis)

Le Free Spins sono un tipo di premio separato (non Spin Wheel) che danno giri gratis su giochi specifici.

### API

```typescript
// Recupera free spins disponibili
UserRewardsApi.getMyAvailableFreeSpins(): Promise<UserRewardResponseDto[]>
```

### Aggregazione

```typescript
interface AggregatedFreeSpins {
  gameId: string;
  gameGuid: string;
  gameName: string;
  gameIcon?: string;
  totalSpins: number;
  spinsUsed: number;
  remainingSpins: number;
  earliestExpiresAt?: Date;
  sourceTitles: string[];
  entries: UserRewardResponseDto[];
}

// Aggrega per gameId, filtra expired e senza spin
function aggregateFreeSpins(items: UserRewardResponseDto[]): AggregatedFreeSpins[] {
  // ... logica simile a spin wheels
}
```

---

## Esempio Completo

```typescript
// SpinWheelPlayer.tsx - Versione semplificata

export function SpinWheelPlayer({ spinWheelId, onSpinFinished }) {
  const [loading, setLoading] = useState(true);
  const [wedges, setWedges] = useState([]);
  const [assets, setAssets] = useState({});
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinResult, setSpinResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  
  // Carica ruota
  useEffect(() => {
    async function load() {
      try {
        const wheel = await SpinWheelsApi.getSpinWheelById(spinWheelId);
        setWedges(wheel.wedges?.wedges || []);
        setAssets({
          middlePart: wheel.middlePartUrl,
          wheelBase: wheel.wheelBaseUrl,
          // ... altri assets
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [spinWheelId]);
  
  // Esegui spin
  const handleSpin = async () => {
    if (isSpinning || wedges.length === 0) return;
    
    try {
      // 1. Risultato dal server
      const result = await SpinWheelsApi.spinWheel(spinWheelId);
      const winningWedge = wedges[result.wedgeIndex];
      setSpinResult(winningWedge);
      
      // 2. Calcola angolo target
      const wedgeAngle = 360 / wedges.length;
      const targetAngle = result.wedgeIndex * wedgeAngle;
      const totalRotation = 7 * 360 + (360 - targetAngle);
      
      // 3. Avvia animazione
      setIsSpinning(true);
      animateSpin(rotation, rotation + totalRotation, 3000, (finalRotation) => {
        setRotation(finalRotation);
        setIsSpinning(false);
        setTimeout(() => setShowResult(true), 500);
      });
    } catch (err) {
      console.error('Spin failed:', err);
    }
  };
  
  // Chiudi risultato
  const handleCloseResult = () => {
    setShowResult(false);
    onSpinFinished?.();
  };
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <WheelVisualization 
        assets={assets}
        rotation={rotation}
        isSpinning={isSpinning}
      />
      
      <button onClick={handleSpin} disabled={isSpinning}>
        {isSpinning ? 'Spinning...' : 'Spin The Wheel'}
      </button>
      
      <SpinResultPopup
        isOpen={showResult}
        onClose={handleCloseResult}
        result={spinResult}
      />
    </div>
  );
}
```

---

## Note Finali

- Il risultato dello spin è sempre **server-authoritative**
- L'animazione è puramente visiva e segue il risultato del server
- Gli assets visivi (immagini, suoni) sono configurabili dal backend
- Il sistema supporta multiple ruote con spin aggregati
- I premi possono essere di vari tipi (valute, VIP points, free spins, badge, ecc.)
- Eventi custom permettono comunicazione tra componenti
