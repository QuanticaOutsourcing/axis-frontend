# VIP Perks System Integration Guide

Questo documento fornisce una guida dettagliata su come funziona il sistema dei Perks VIP, come vengono associati ai livelli VIP, e come viene identificato il livello corrente dell'utente per mostrare i perks appropriati.

---

## Indice

1. [Panoramica del Sistema](#panoramica-del-sistema)
2. [Struttura dei Dati](#struttura-dei-dati)
3. [API Layer](#api-layer)
4. [Come i Perks sono Associati ai Livelli](#come-i-perks-sono-associati-ai-livelli)
5. [Matching del Livello VIP Corrente](#matching-del-livello-vip-corrente)
6. [Rendering dei Perks nell'UI](#rendering-dei-perks-nellui)
7. [Diagramma di Flusso Completo](#diagramma-di-flusso-completo)
8. [Esempio Pratico](#esempio-pratico)
9. [Checklist di Implementazione](#checklist-di-implementazione)

---

## Panoramica del Sistema

Il sistema dei VIP Perks ha una struttura a tre livelli:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          VIP Perks System                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────┐                                                    │
│  │    VIP Perks        │ ◄── Definizioni dei perks (titolo, tipo, ordine)  │
│  │    (Definitions)    │                                                    │
│  └─────────────────────┘                                                    │
│            │                                                                 │
│            │  1:N relationship                                              │
│            ▼                                                                 │
│  ┌─────────────────────┐                                                    │
│  │  VIP Perk Values    │ ◄── Valori specifici per ogni livello VIP         │
│  │  (Level-specific)   │     (es: "true", "false", "5%", "1000 GC")        │
│  └─────────────────────┘                                                    │
│            │                                                                 │
│            │  Embedded in                                                   │
│            ▼                                                                 │
│  ┌─────────────────────┐                                                    │
│  │    VIP Levels       │ ◄── Ogni livello contiene array `perkValues[]`    │
│  │    (Aggregated)     │                                                    │
│  └─────────────────────┘                                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Terminologia

| Termine | Descrizione |
|---------|-------------|
| **VIP Perk** | Definizione di un beneficio (es: "VIP Support", "Weekly Drop") |
| **VIP Perk Value** | Valore di un perk per uno specifico livello VIP |
| **perkValues** | Array di VipPerkValueResponseDto embedded in VipLevelResponseDto |

---

## Struttura dei Dati

### 1. VIP Perk (Definizione)

La definizione base di un perk. Gestita da admin.

```typescript
// File: CoreBridge/src/api/VipPerksApi.ts

export interface VipPerkResponseDto {
    id: string;              // ID univoco del perk
    title: string;           // Titolo visualizzato (es: "VIP Support")
    valueType: string;       // Tipo del valore (boolean, percentage, currency, etc.)
    visible: boolean;        // Se mostrare il perk nell'UI
    sortIndex: number;       // Ordine di visualizzazione
    createdAt: Date;
    updatedAt: Date | null;
}
```

**Esempi di Perks:**
```
id: "perk-001", title: "VIP Support",     valueType: "boolean"
id: "perk-002", title: "Birthday Bonus",  valueType: "boolean"
id: "perk-003", title: "Weekly SC Drop",  valueType: "currency"
id: "perk-004", title: "Extra SC %",      valueType: "percentage"
```

### 2. VIP Perk Value (Valore per Livello)

Il valore specifico di un perk per un determinato livello VIP.

```typescript
// File: CoreBridge/src/api/VipPerkValuesApi.ts

export interface VipPerkValueResponseDto {
    id: string;              // ID univoco del perk value
    vipId: string;           // ID del livello VIP associato
    perkId: string;          // ID del perk (riferimento a VipPerk)
    value: string;           // Valore (es: "true", "false", "5%", "1000")
    visible: boolean;        // Se mostrare questo valore nell'UI
    createdAt: Date;
    updatedAt: Date;
    vipLevelName?: string;   // Nome del livello VIP (opzionale, per display)
    perkTitle?: string;      // Titolo del perk (opzionale, per display)
}
```

**Esempio di Matrice Perks × Livelli:**

| Perk               | Star Seeker | Galaxy Explorer | Cosmic Commander |
|--------------------|-------------|-----------------|------------------|
| VIP Support        | `false`     | `true`          | `true`           |
| Birthday Bonus     | `false`     | `false`         | `true`           |
| Weekly SC Drop     | `0`         | `500`           | `2000`           |
| Extra SC %         | `0%`        | `5%`            | `15%`            |

### 3. VIP Level con Perks Embedded

Quando richiedi i livelli VIP, ogni livello contiene già i suoi perk values.

```typescript
// File: CoreBridge/src/api/VipLevelsApi.ts

export interface VipLevelResponseDto {
    id: string;
    name: string | null;              // Es: "Star Seeker", "Galaxy Explorer"
    displayTitle?: string;            // Es: "Space Cadet"
    displaySubtitle?: string;         // Es: "Beginner Rank"
    pointsNeeded: number;             // Punti richiesti per questo livello
    image: string | null;             // Badge del livello
    
    // Perks embedded - QUESTO È IL CAMPO CHIAVE
    perkValues: VipPerkValueResponseDto[];
    
    // Altri campi legacy (non usati se perkValues è presente)
    weeklyDropCurrency1: number | null;
    weeklyDropCurrency2: number | null;
    vipSupport: boolean;
    birthdayBonus: boolean;
    // ...
}
```

---

## API Layer

### VipPerksApi - Gestione Definizioni Perks

```typescript
// File: CoreBridge/src/api/VipPerksApi.ts

export class VipPerksApi {
    private static basePath = 'vip-perks';

    /**
     * Get all VIP perks with optional filtering
     * Usato principalmente da admin per gestire le definizioni
     */
    public static async findAll(
        query: QueryVipPerkDto = {}
    ): Promise<PaginatedVipPerkResponseDto> {
        return APIClient.request<PaginatedVipPerkResponseDto>(
            this.basePath,
            { method: 'GET', query }
        );
    }

    /**
     * Get VIP perk by ID
     */
    public static async findOne(id: string): Promise<VipPerkResponseDto> {
        return APIClient.request<VipPerkResponseDto>(
            `${this.basePath}/${id}`,
            { method: 'GET' }
        );
    }
}
```

### VipPerkValuesApi - Gestione Valori Perks

```typescript
// File: CoreBridge/src/api/VipPerkValuesApi.ts

export class VipPerkValuesApi {
    private static basePath = 'api/v1/vip-perk-values';

    /**
     * Get all VIP perk values with pagination and filtering
     */
    public static async findAll(
        query: QueryVipPerkValueDto = {}
    ): Promise<PaginatedVipPerkValueResponseDto> {
        return APIClient.request<PaginatedVipPerkValueResponseDto>(
            this.basePath,
            { method: 'GET', query }
        );
    }

    /**
     * Get all VIP perk values for a specific VIP level
     * Utile per ottenere tutti i perks di un singolo livello
     */
    public static async findByVipLevel(
        vipId: string
    ): Promise<VipPerkValueResponseDto[]> {
        return APIClient.request<VipPerkValueResponseDto[]>(
            `${this.basePath}/vip-level/${vipId}`,
            { method: 'GET' }
        );
    }
}
```

### VipLevelsApi - Livelli con Perks Inclusi

```typescript
// File: CoreBridge/src/api/VipLevelsApi.ts

export class VipLevelsApi {

    /**
     * Get all VIP levels - INCLUDE perkValues[]
     * Questo è l'endpoint principale per ottenere livelli con perks
     */
    public static async findAll(
        query: QueryVipLevelDto = {}
    ): Promise<PaginatedVipLevelResponseDto> {
        return APIClient.request<PaginatedVipLevelResponseDto>("/vip-levels", {
            method: "GET",
            query,
        });
    }

    /**
     * Get single VIP level by ID - INCLUDE perkValues[]
     */
    public static async findOne(id: string): Promise<VipLevelResponseDto> {
        return APIClient.request<VipLevelResponseDto>(`/vip-levels/${id}`, {
            method: "GET",
        });
    }

    /**
     * V2: Get all VIP levels with perks AND sublevels
     */
    public static async getAllVipLevelsV2(): Promise<VipLevelWithPerksAndSublevelsDto[]> {
        return APIClient.request<VipLevelWithPerksAndSublevelsDto[]>(
            "/vip-levels/v2/vip",
            { method: "GET" }
        );
    }
}
```

---

## Come i Perks sono Associati ai Livelli

### Flusso di Dati

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     Flusso di Associazione Perks → Livelli                  │
└─────────────────────────────────────────────────────────────────────────────┘

1. DEFINIZIONE (Admin)
   ┌──────────────────────────────────────────────────────────────────────┐
   │  VipPerksApi.create({ title: "VIP Support", valueType: "boolean" }) │
   │                                                                      │
   │  Risultato: perk con ID "perk-vip-support"                          │
   └──────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
2. ASSEGNAZIONE VALORE PER LIVELLO (Admin)
   ┌──────────────────────────────────────────────────────────────────────┐
   │  Per ogni livello VIP, si crea un VipPerkValue:                     │
   │                                                                      │
   │  VipPerkValuesApi.create({                                          │
   │      vipId: "level-star-seeker",                                    │
   │      perkId: "perk-vip-support",                                    │
   │      value: "false",                                                │
   │      visible: true                                                  │
   │  })                                                                 │
   │                                                                      │
   │  VipPerkValuesApi.create({                                          │
   │      vipId: "level-galaxy-explorer",                                │
   │      perkId: "perk-vip-support",                                    │
   │      value: "true",                                                 │
   │      visible: true                                                  │
   │  })                                                                 │
   └──────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
3. FETCH CON EMBEDDING (Frontend)
   ┌──────────────────────────────────────────────────────────────────────┐
   │  const response = await VipLevelsApi.findAll();                     │
   │                                                                      │
   │  // Il backend ritorna ogni livello con perkValues già embedded:    │
   │  response.data = [                                                  │
   │    {                                                                │
   │      id: "level-star-seeker",                                       │
   │      name: "Star Seeker",                                           │
   │      perkValues: [                                                  │
   │        { perkId: "perk-vip-support", value: "false", ... },        │
   │        { perkId: "perk-birthday", value: "false", ... },           │
   │      ]                                                              │
   │    },                                                               │
   │    {                                                                │
   │      id: "level-galaxy-explorer",                                   │
   │      name: "Galaxy Explorer",                                       │
   │      perkValues: [                                                  │
   │        { perkId: "perk-vip-support", value: "true", ... },         │
   │        { perkId: "perk-birthday", value: "false", ... },           │
   │      ]                                                              │
   │    },                                                               │
   │  ]                                                                  │
   └──────────────────────────────────────────────────────────────────────┘
```

### Struttura JSON Esempio

```json
{
  "data": [
    {
      "id": "vip-level-001",
      "name": "Star Seeker",
      "displayTitle": "Space Cadet",
      "displaySubtitle": "Beginner",
      "pointsNeeded": 0,
      "image": "/img/vip/star-seeker.png",
      "perkValues": [
        {
          "id": "perk-value-001",
          "vipId": "vip-level-001",
          "perkId": "perk-001",
          "perkTitle": "VIP Support",
          "value": "false",
          "visible": true
        },
        {
          "id": "perk-value-002",
          "vipId": "vip-level-001",
          "perkId": "perk-002",
          "perkTitle": "Birthday Bonus",
          "value": "false",
          "visible": true
        },
        {
          "id": "perk-value-003",
          "vipId": "vip-level-001",
          "perkId": "perk-003",
          "perkTitle": "Weekly SC Drop",
          "value": "0",
          "visible": true
        }
      ]
    },
    {
      "id": "vip-level-002",
      "name": "Galaxy Explorer",
      "displayTitle": "Space Navigator",
      "displaySubtitle": "Intermediate",
      "pointsNeeded": 5000,
      "image": "/img/vip/galaxy-explorer.png",
      "perkValues": [
        {
          "id": "perk-value-004",
          "vipId": "vip-level-002",
          "perkId": "perk-001",
          "perkTitle": "VIP Support",
          "value": "true",
          "visible": true
        },
        {
          "id": "perk-value-005",
          "vipId": "vip-level-002",
          "perkId": "perk-002",
          "perkTitle": "Birthday Bonus",
          "value": "false",
          "visible": true
        },
        {
          "id": "perk-value-006",
          "vipId": "vip-level-002",
          "perkId": "perk-003",
          "perkTitle": "Weekly SC Drop",
          "value": "500",
          "visible": true
        }
      ]
    }
  ]
}
```

---

## Matching del Livello VIP Corrente

### Come Funziona il Matching

Il matching avviene nel hook `useHybridAuth` attraverso questi passaggi:

```typescript
// File: hooks/use-hybrid-auth.tsx

export function useHybridAuth(): UseHybridAuthReturn {
    // 1. OTTENERE IL NOME DEL LIVELLO VIP DELL'UTENTE
    //    Il nome del livello VIP viene dal profilo utente (Redux store)
    const user = useAppSelector(selectUser);
    
    const currentVipLevel = useMemo(() =>
        user?.vipLevelName || "VIP",  // Es: "Star Seeker", "Galaxy Explorer"
        [user?.vipLevelName]
    );

    // 2. OTTENERE TUTTI I LIVELLI VIP (dal Redux, con perkValues embedded)
    const vipLevels = useAppSelector(selectVipLevels);

    // 3. TROVARE L'INDICE DEL LIVELLO CORRENTE
    //    Cerca nell'array vipLevels il livello che ha name === currentVipLevel
    const currentRankIndex = useMemo(() =>
        vipLevels.findIndex(level => level.name === currentVipLevel),
        [vipLevels, currentVipLevel]
    );

    // 4. TROVARE I DATI COMPLETI DEL LIVELLO CORRENTE (inclusi perkValues)
    //    Questo è il MATCHING CHIAVE
    const currentLevelData = useMemo(() =>
        vipLevels.find(level => level.name === currentVipLevel),
        [vipLevels, currentVipLevel]
    );

    // currentLevelData contiene:
    // - id, name, displayTitle, displaySubtitle
    // - pointsNeeded, image
    // - perkValues[] ← TUTTI I PERKS DEL LIVELLO CORRENTE

    return {
        currentVipLevel,      // "Star Seeker"
        currentRankIndex,     // 0
        currentLevelData,     // { id: "...", name: "Star Seeker", perkValues: [...] }
        // ...
    };
}
```

### Diagramma del Matching

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Matching VIP Level Flow                                │
└─────────────────────────────────────────────────────────────────────────────┘

              User Profile (Redux)                 VIP Levels Array (Redux)
              ┌─────────────────────┐             ┌──────────────────────────┐
              │ vipLevelName:       │             │ [                        │
              │ "Galaxy Explorer"   │             │   { name: "Star Seeker", │
              └─────────────────────┘             │     perkValues: [...] }, │
                        │                         │   { name: "Galaxy Exp",  │
                        │                         │     perkValues: [...] }, │
                        │                         │   { name: "Cosmic Cmd",  │
                        │                         │     perkValues: [...] }  │
                        │                         │ ]                        │
                        │                         └──────────────────────────┘
                        │                                    │
                        ▼                                    │
              ┌─────────────────────┐                       │
              │ currentVipLevel =   │                       │
              │ "Galaxy Explorer"   │                       │
              └─────────────────────┘                       │
                        │                                    │
                        │                                    │
                        └──────────────────┬─────────────────┘
                                           │
                                           ▼
                        ┌──────────────────────────────────────┐
                        │ MATCHING:                            │
                        │                                      │
                        │ vipLevels.find(                     │
                        │   level => level.name === "Galaxy Explorer"  │
                        │ )                                    │
                        └──────────────────────────────────────┘
                                           │
                                           ▼
                        ┌──────────────────────────────────────┐
                        │ currentLevelData = {                 │
                        │   id: "vip-level-002",               │
                        │   name: "Galaxy Explorer",           │
                        │   displayTitle: "Space Navigator",   │
                        │   perkValues: [                      │
                        │     { perkTitle: "VIP Support",      │
                        │       value: "true", visible: true },│
                        │     { perkTitle: "Birthday Bonus",   │
                        │       value: "false", visible: true },│
                        │     { perkTitle: "Weekly SC Drop",   │
                        │       value: "500", visible: true }  │
                        │   ]                                  │
                        │ }                                    │
                        └──────────────────────────────────────┘
```

### Da Dove Viene vipLevelName?

Il `vipLevelName` dell'utente viene popolato in questi modi:

1. **Dal profilo utente via API:**
   ```typescript
   // ProfileResponseDto include:
   {
     vipLevelId?: string;
     vipLevelName?: string;   // ← Questo campo
     userPoints?: string;
   }
   ```

2. **Salvato in Redux:**
   ```typescript
   // In AuthProviderWrapper.tsx
   const userData: PersistedUserData = {
     // ...
     vipLevelId: user.getVipLevelId() || null,
     vipLevelName: user.getVipLevelName() || null,  // ← Salvato qui
     userPoints: user.getUserPoints() || null,
   };
   dispatch(setUser(userData));
   ```

3. **Letto da useHybridAuth:**
   ```typescript
   const user = useAppSelector(selectUser);
   const currentVipLevel = user?.vipLevelName || "VIP";
   ```

---

## Rendering dei Perks nell'UI

### Componente PerkItem

Il componente per renderizzare un singolo perk:

```typescript
// File: components/vip/VipBenefitsSection.tsx (e VipRanksGrid.tsx)

import { VipPerkValueResponseDto } from "corebridge";
import { Lock } from "lucide-react";
import TrueThing from "@/components/zunado/icons/true-thing";

const PerkItem = ({ perk }: { perk: VipPerkValueResponseDto }) => {
    
    /**
     * Renderizza il valore del perk in base al suo contenuto:
     * - "true"  → Icona check verde (disponibile)
     * - "false" → Icona lucchetto (non disponibile)
     * - altro   → Mostra il valore come testo (es: "5%", "1000 GC")
     */
    const renderPerkValue = (value: string) => {
        const lowerValue = value.toLowerCase();

        if (lowerValue === 'true') {
            // Perk disponibile - mostra check
            return <TrueThing className="text-green-400 w-5 h-5" />;
        } else if (lowerValue === 'false') {
            // Perk non disponibile - mostra lucchetto
            return <Lock className="w-5 h-5 text-gray-400" />;
        } else {
            // Valore custom (percentuale, numero, testo)
            return <span className="text-green-400 font-medium">{value}</span>;
        }
    };

    return (
        <div className="flex items-start gap-3 text-sm">
            {/* Titolo del perk */}
            <span className="text-white flex-1">
                {perk.perkTitle || 'Unknown Perk'}
            </span>
            
            {/* Valore del perk */}
            {renderPerkValue(perk.value)}
        </div>
    );
};
```

### VipBenefitsSection - Mostra i Perks del Livello Corrente

```typescript
// File: components/vip/VipBenefitsSection.tsx

interface VipBenefitsSectionProps {
    currentLevelData: VipLevelResponseDto | undefined;
    isPublicView?: boolean;
}

export function VipBenefitsSection({ 
    currentLevelData, 
    isPublicView = false 
}: VipBenefitsSectionProps) {
    const t = useTranslations('VIP');

    // Se non c'è livello, mostra fallback
    if (!currentLevelData) {
        return (
            <div className={isPublicView ? 'blur-effect' : ''}>
                <span>Exclusive Promotions</span>
                <TrueThing />
            </div>
        );
    }

    return (
        <div className={isPublicView ? 'blur-effect' : ''}>
            {/* Header con titolo e sottotitolo del livello */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <TrophyIcon />
                    <span>{currentLevelData.displayTitle}</span>
                </div>
                <span>{currentLevelData.displaySubtitle}</span>
            </div>

            {/* Lista dei perks - FILTRATI per visible === true */}
            <div className="space-y-2">
                {currentLevelData.perkValues
                    ?.filter(perk => perk.visible)  // ← Solo perks visibili
                    .map((perk, index) => (
                        <PerkItem key={index} perk={perk} />
                    ))
                }
            </div>
        </div>
    );
}
```

### VipRanksGrid - Mostra i Perks di Tutti i Livelli

```typescript
// File: components/vip/VipRanksGrid.tsx

interface VipRanksGridProps {
    vipStatuses: VipLevelResponseDto[];    // Tutti i livelli VIP
    allVipSublevels: VipSublevelResponseDto[];
    currentRankIndex?: number;              // Indice del livello corrente
}

export function VipRanksGrid({ 
    vipStatuses, 
    allVipSublevels, 
    currentRankIndex = 0 
}: VipRanksGridProps) {
    
    const VipCard = ({ 
        status, 
        isCurrentRank 
    }: { 
        status: VipLevelResponseDto; 
        isCurrentRank: boolean 
    }) => {
        return (
            <ZPanel colorScheme={isCurrentRank ? "purpleAccent" : "purple"}>
                {/* ... header, badges ... */}
                
                {/* Nome livello */}
                <h3>{status.name}</h3>
                
                {/* Titolo e sottotitolo */}
                <span>{status.displayTitle}</span>
                <span>{status.displaySubtitle}</span>

                {/* LISTA PERKS del livello */}
                <div className="w-full space-y-2 mb-4">
                    {status.perkValues
                        ?.filter(perk => perk.visible)
                        .map((perk, index) => (
                            <PerkItem key={index} perk={perk} />
                        ))
                    }
                </div>

                {/* Badge "My Rank" se è il livello corrente */}
                {isCurrentRank && (
                    <div className="current-rank-badge">My Rank</div>
                )}
            </ZPanel>
        );
    };

    return (
        <div className="grid grid-cols-3 gap-4">
            {vipStatuses.map((status, index) => (
                <VipCard
                    key={status.id}
                    status={status}
                    isCurrentRank={index === currentRankIndex}
                />
            ))}
        </div>
    );
}
```

---

## Diagramma di Flusso Completo

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    Complete VIP Perks Flow                                   │
└─────────────────────────────────────────────────────────────────────────────┘

[App Load / Login]
        │
        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                    AuthProviderWrapper                                     │
│                                                                            │
│  1. Fetch VIP Levels:                                                     │
│     const levels = await VipLevelsApi.findAll();                          │
│     // Ogni livello ha perkValues[] embedded                              │
│                                                                            │
│  2. Store in Redux:                                                       │
│     dispatch(setPublicVipData({                                           │
│         vipLevels: levels.data,  // ← Include perkValues                  │
│         allVipSublevels: sublevels                                        │
│     }));                                                                  │
│                                                                            │
│  3. User Profile (dopo login):                                            │
│     dispatch(setUser({                                                    │
│         vipLevelName: user.getVipLevelName(),  // ← "Galaxy Explorer"     │
│         vipLevelId: user.getVipLevelId(),                                 │
│         userPoints: user.getUserPoints()                                  │
│     }));                                                                  │
└────────────────────────────────────────────────────────────────────────────┘
        │
        │                   Redux Store
        │     ┌─────────────────────────────────────────────────────────────┐
        │     │  vipSlice: {                                                │
        │     │    vipLevels: [                                             │
        │     │      { name: "Star Seeker", perkValues: [...] },            │
        │     │      { name: "Galaxy Explorer", perkValues: [...] },        │
        │     │      { name: "Cosmic Commander", perkValues: [...] }        │
        │     │    ]                                                        │
        │     │  }                                                          │
        │     │  userSlice: {                                               │
        │     │    vipLevelName: "Galaxy Explorer"                          │
        │     │  }                                                          │
        │     └─────────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                    useHybridAuth Hook                                      │
│                                                                            │
│  // Read from Redux                                                       │
│  const vipLevels = useAppSelector(selectVipLevels);                       │
│  const user = useAppSelector(selectUser);                                 │
│                                                                            │
│  // Get current VIP level name                                            │
│  const currentVipLevel = user?.vipLevelName || "VIP";                     │
│  // Result: "Galaxy Explorer"                                             │
│                                                                            │
│  // MATCHING: Find the level data with perks                              │
│  const currentLevelData = vipLevels.find(                                 │
│    level => level.name === currentVipLevel                                │
│  );                                                                       │
│  // Result: { name: "Galaxy Explorer", perkValues: [...] }                │
│                                                                            │
│  // Find index for highlighting                                           │
│  const currentRankIndex = vipLevels.findIndex(                            │
│    level => level.name === currentVipLevel                                │
│  );                                                                       │
│  // Result: 1                                                             │
└────────────────────────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                    LoyaltyClientContent                                    │
│                                                                            │
│  const {                                                                  │
│    vipStatuses,        // All VIP levels with perkValues                  │
│    currentLevelData,   // Current level with perkValues                   │
│    currentRankIndex,   // Index of current level (for highlighting)       │
│  } = useHybridAuth();                                                     │
│                                                                            │
│  return (                                                                 │
│    <>                                                                     │
│      {/* Shows perks of CURRENT level */}                                 │
│      <VipBenefitsSection                                                  │
│        currentLevelData={currentLevelData}                                │
│      />                                                                   │
│                                                                            │
│      {/* Shows ALL levels with their perks, highlights current */}        │
│      <VipRanksGrid                                                        │
│        vipStatuses={vipStatuses}                                          │
│        currentRankIndex={currentRankIndex}                                │
│      />                                                                   │
│    </>                                                                    │
│  );                                                                       │
└────────────────────────────────────────────────────────────────────────────┘
        │
        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                    Rendered UI                                             │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │ YOUR COSMIC RANK                                                     │ │
│  │                                                                      │ │
│  │ [Badge] Galaxy Explorer                                              │ │
│  │         Current Space Gems: 7,500                                    │ │
│  │                                                                      │ │
│  │ ┌──────────────────────────────────────────────────────────────────┐│ │
│  │ │ PERKS (from currentLevelData.perkValues):                        ││ │
│  │ │                                                                  ││ │
│  │ │  VIP Support              ✓                                      ││ │
│  │ │  Birthday Bonus           🔒                                      ││ │
│  │ │  Weekly SC Drop           500                                    ││ │
│  │ │  Extra SC %               5%                                     ││ │
│  │ └──────────────────────────────────────────────────────────────────┘│ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │ ALL VIP RANKS                                                        │ │
│  │                                                                      │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐                     │ │
│  │  │Star Seeker │  │Galaxy Exp. │  │Cosmic Cmd. │                     │ │
│  │  │            │  │  ★ MY RANK │  │            │                     │ │
│  │  │VIP Support🔒│  │VIP Support ✓│  │VIP Support ✓│                     │ │
│  │  │Birthday  🔒│  │Birthday  🔒│  │Birthday   ✓│                     │ │
│  │  │Weekly    0 │  │Weekly  500 │  │Weekly  2000│                     │ │
│  │  │Extra    0% │  │Extra    5% │  │Extra   15% │                     │ │
│  │  └────────────┘  └────────────┘  └────────────┘                     │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Esempio Pratico

### Scenario Completo

```typescript
// 1. App starts - AuthProviderWrapper fetches VIP levels
// VipLevelsApi.findAll() returns:
const vipLevels = [
  {
    id: "level-1",
    name: "Star Seeker",
    perkValues: [
      { perkTitle: "VIP Support", value: "false", visible: true },
      { perkTitle: "Weekly SC Drop", value: "0", visible: true },
    ]
  },
  {
    id: "level-2", 
    name: "Galaxy Explorer",
    perkValues: [
      { perkTitle: "VIP Support", value: "true", visible: true },
      { perkTitle: "Weekly SC Drop", value: "500", visible: true },
    ]
  },
  {
    id: "level-3",
    name: "Cosmic Commander", 
    perkValues: [
      { perkTitle: "VIP Support", value: "true", visible: true },
      { perkTitle: "Weekly SC Drop", value: "2000", visible: true },
    ]
  }
];

// 2. User logs in - Profile contains vipLevelName
const userProfile = {
  vipLevelName: "Galaxy Explorer",  // ← User's current level
  userPoints: "7500"
};

// 3. useHybridAuth performs matching
const currentVipLevel = "Galaxy Explorer";

const currentLevelData = vipLevels.find(
  level => level.name === currentVipLevel
);
// Result:
// {
//   id: "level-2",
//   name: "Galaxy Explorer",
//   perkValues: [
//     { perkTitle: "VIP Support", value: "true", visible: true },
//     { perkTitle: "Weekly SC Drop", value: "500", visible: true },
//   ]
// }

const currentRankIndex = vipLevels.findIndex(
  level => level.name === currentVipLevel
);
// Result: 1

// 4. Components use the data
// VipBenefitsSection receives currentLevelData and renders:
// - VIP Support: ✓ (true)
// - Weekly SC Drop: 500

// VipRanksGrid receives vipStatuses and currentRankIndex
// Renders all 3 levels, highlights index 1 (Galaxy Explorer)
```

---

## Checklist di Implementazione

### API Setup

- [ ] Import `VipLevelsApi` da CoreBridge
- [ ] Import `VipPerksApi` da CoreBridge (opzionale, per admin)
- [ ] Import `VipPerkValuesApi` da CoreBridge (opzionale, per admin)
- [ ] Configurare `APIClient` con autenticazione

### State Management (Redux)

- [ ] Creare `vipSlice` con state per `vipLevels`
- [ ] Implementare action `setPublicVipData` che include perkValues
- [ ] Implementare selector `selectVipLevels`

### Data Fetching

- [ ] Fetch VIP levels all'avvio app (AuthProviderWrapper)
- [ ] Assicurarsi che la risposta includa `perkValues[]`
- [ ] Salvare in Redux

### Matching Logic

- [ ] Leggere `vipLevelName` dal profilo utente
- [ ] Implementare `currentVipLevel = user?.vipLevelName`
- [ ] Implementare matching: `vipLevels.find(level => level.name === currentVipLevel)`
- [ ] Calcolare `currentRankIndex` per highlighting

### UI Components

- [ ] Creare componente `PerkItem` con logica di rendering:
  - [ ] `"true"` → icona check
  - [ ] `"false"` → icona lucchetto
  - [ ] altro → testo
- [ ] Creare `VipBenefitsSection` per mostrare perks del livello corrente
- [ ] Creare `VipRanksGrid` per mostrare tutti i livelli con perks
- [ ] Filtrare perks per `visible === true`
- [ ] Evidenziare il livello corrente con `currentRankIndex`

### Gestione Casi Edge

- [ ] Gestire caso `currentLevelData === undefined`
- [ ] Gestire caso `perkValues` vuoto
- [ ] Gestire vista pubblica (senza utente loggato)

---

Questa documentazione fornisce tutti i dettagli necessari per implementare e comprendere il sistema dei VIP Perks, incluso il matching del livello corrente dell'utente.
