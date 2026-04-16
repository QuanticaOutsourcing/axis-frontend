# Store Packages & Special Offers Integration Guide

Questa guida documenta come recuperare e visualizzare i pacchetti dello store e le offerte speciali nel frontend Zunado.

## Architettura Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js + React)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    GetCoinsClientContent                             │   │
│  │                                                                      │   │
│  │  1. Carica pacchetti con CoinPackagesApi.getPackagesWithBestOffers() │   │
│  │  2. Ordina: Strong_accent first, poi per prezzo                     │   │
│  │  3. Renderizza con ShopItem components                              │   │
│  │  4. Gestisce click → modal pagamento                                │   │
│  │                                                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         ShopItem Component                           │   │
│  │                                                                      │   │
│  │  ┌────────────────────────────────────────────────────────────────┐ │   │
│  │  │  TOP BADGES (es. "BEST VALUE", "50% OFF")                      │ │   │
│  │  ├────────────────────────────────────────────────────────────────┤ │   │
│  │  │                                                                 │ │   │
│  │  │  🪙 15,000 ZUNADO COINS     ┌────────────────┐                 │ │   │
│  │  │     +5,000 BONUS COINS      │  $19.99        │◄─ Prezzo orig.  │ │   │
│  │  │                             │  ────────       │   barrato       │ │   │
│  │  │  💎 25 SWEEP COINS          │ [$9.99]        │◄─ Prezzo finale │ │   │
│  │  │     +10 FREE SC             └────────────────┘                 │ │   │
│  │  │                                                                 │ │   │
│  │  │  [🚀 EXCLUSIVE] [💰 SAVE 50%]  ◄─ Inner Badges                 │ │   │
│  │  │                                                                 │ │   │
│  │  └────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                      │   │
│  │  ColorScheme basato su card_style:                                   │   │
│  │  - Strong_accent → light_blue (offerte speciali/promozioni)         │   │
│  │  - Accent → blue                                                     │   │
│  │  - Standard → purple                                                 │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND API                                       │
│                                                                             │
│  COIN PACKAGES:                                                             │
│  GET  /coin-packages                          - Lista tutti i pacchetti    │
│  GET  /coin-packages/:id                      - Dettaglio pacchetto        │
│  GET  /coin-packages/packages-with-best-offers - Pacchetti + migliore      │
│                                                  offerta per utente        │
│  GET  /coin-packages/promotion-granted-packages - Pacchetti da promozioni  │
│                                                                             │
│  COIN PACKAGE OFFERS:                                                       │
│  GET  /coin-package-offers                    - Lista tutte le offerte     │
│  GET  /coin-package-offers/active             - Solo offerte attive        │
│  GET  /coin-package-offers/package/:id        - Offerte per pacchetto      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. CoinPackagesApi - Recupero Pacchetti

### 1.1 DTOs (Data Transfer Objects)

```typescript
// Pacchetto base
export interface CoinPackageResponseDto {
    id: string;
    name: string;
    amount: number;        // Prezzo in USD (es. 9.99)
    currency: string;      // "USD"
    locale: string;        // "en-US"
    gc: number;            // Gold Coins inclusi
    sc: number;            // Sweep Coins inclusi
    image: string;         // URL immagine pacchetto
    display_tag?: string;  // Tag display (es. "POPULAR", "BEST VALUE")
    visible: boolean;      // Se il pacchetto è visibile
    created_at: Date;
    updated_at: Date;
}

// Stile card per offerte
export enum CardStyle {
    Strong_accent = 'Strong_accent',  // Offerte speciali (evidenziate)
    Accent = 'Accent',                // Offerte normali
    Standard = 'Standard',            // Pacchetto base
}

// Badge superiore (sopra la card)
export interface TopBadge {
    TEXT: string;    // Testo del badge (es. "BEST VALUE")
    PRESET: string;  // Preset colore: 'accent_1'=yellow, 'accent_2'=purple, 'accent_3'=green, 'accent_4'=blue
}

// Badge interno (dentro la card)
export interface InnerBadge {
    TEXT: string;    // Testo del badge (es. "SAVE 50%")
    PRESET: string;  // Preset colore
}

// Testo aggiuntivo per coin display
export interface AdditionalText {
    normal_text: string;   // Testo normale (es. "+5,000")
    accent_text: string;   // Testo evidenziato (es. "BONUS COINS")
}

// Offerta su un pacchetto
export interface AvailableOfferResponseDto {
    id: string;
    package: string;                    // ID del pacchetto
    discount?: number;                  // Valore sconto (es. 50 o 5.00)
    is_percentage_discount: boolean;    // true = 50%, false = $5.00
    is_perpetual: boolean;              // true = sempre attiva
    from?: Date;                        // Data inizio (se non perpetua)
    to?: Date;                          // Data fine (se non perpetua)
    image?: string;                     // Immagine offerta
    description?: string;               // Descrizione
    card_style?: CardStyle;             // Stile della card
    top_badges?: TopBadge[];            // Badge sopra la card
    inner_badges?: InnerBadge[];        // Badge dentro la card
    gc_additional_text?: AdditionalText; // Testo extra per GC
    sc_additional_text?: AdditionalText; // Testo extra per SC
    created_at: Date;
}

// Pacchetto con la migliore offerta disponibile
export interface PackageWithBestOfferDto {
    package: CoinPackageResponseDto;           // Dati pacchetto base
    bestOffer: AvailableOfferResponseDto | null; // Migliore offerta (se presente)
    isPromotionGranted?: boolean;              // true se da promozione utente
    grantDetails?: GrantedCoinPackageDto[];    // Dettagli promozione
    totalRemainingPurchases?: number;          // Acquisti rimanenti (se limitato)
    hasActiveOffer?: boolean;                  // Ha un'offerta attiva
}

// Dettagli pacchetto concesso da promozione
export interface GrantedCoinPackageDto {
    userPromotionId: string;
    coinPackageId: string;
    offerId?: string;
    maxPurchases: number;           // Max acquisti consentiti
    timesPurchased: number;         // Acquisti già effettuati
    remainingPurchases: number;     // Acquisti rimanenti
    isStackable: boolean;           // Se cumulabile con altre promo
    promotionTitle: string;         // Nome promozione
    expiresAt?: Date;               // Scadenza promozione
}

// Risposta API con tutti i pacchetti e offerte
export interface PackagesWithBestOffersResponseDto {
    packages: PackageWithBestOfferDto[];
}
```

### 1.2 Implementazione CoinPackagesApi

```typescript
export class CoinPackagesApi {
    private static basePath = 'coin-packages';

    /**
     * ⭐ ENDPOINT PRINCIPALE: Recupera tutti i pacchetti con la migliore offerta
     * Include anche pacchetti concessi tramite promozioni utente
     * 
     * Questo è l'endpoint da usare per la pagina Get Coins
     */
    public static async getPackagesWithBestOffers(): Promise<PackagesWithBestOffersResponseDto> {
        return APIClient.request<PackagesWithBestOffersResponseDto>(
            `${this.basePath}/packages-with-best-offers`,
            { method: 'GET' }
        );
    }

    /**
     * Lista tutti i pacchetti visibili (senza offerte)
     */
    public static async findAll(
        filter: CoinPackageFilterDto = {}
    ): Promise<PaginatedCoinPackageResponseDto> {
        return APIClient.request<PaginatedCoinPackageResponseDto>(
            this.basePath,
            { method: 'GET', query: filter }
        );
    }

    /**
     * Dettaglio singolo pacchetto
     */
    public static async findOne(id: string): Promise<CoinPackageResponseDto> {
        return APIClient.request<CoinPackageResponseDto>(
            `${this.basePath}/${id}`,
            { method: 'GET' }
        );
    }

    /**
     * Pacchetti per valuta specifica
     */
    public static async findByCurrency(currency: string): Promise<CoinPackageResponseDto[]> {
        return APIClient.request<CoinPackageResponseDto[]>(
            `${this.basePath}/currency/${currency}`,
            { method: 'GET' }
        );
    }

    /**
     * Tutte le offerte attive disponibili
     */
    public static async getAllAvailableOffers(): Promise<{ offers: AvailableOfferResponseDto[] }> {
        return APIClient.request(
            `${this.basePath}/available-offers`,
            { method: 'GET' }
        );
    }

    /**
     * Offerte disponibili per un pacchetto specifico
     */
    public static async getAvailableOffersForPackage(
        packageId: string
    ): Promise<{ offers: AvailableOfferResponseDto[] }> {
        return APIClient.request(
            `${this.basePath}/available-offers/${packageId}`,
            { method: 'GET' }
        );
    }

    /**
     * Migliore offerta per un pacchetto specifico
     */
    public static async getBestOfferForPackage(
        packageId: string
    ): Promise<{
        bestOffer: AvailableOfferResponseDto | null;
        originalPrice: number;
        discountedPrice: number | null;
        savings: number | null;
        savingsPercentage: number | null;
    }> {
        return APIClient.request(
            `${this.basePath}/best-offer/${packageId}`,
            { method: 'GET' }
        );
    }

    /**
     * Pacchetti concessi tramite promozioni attive dell'utente
     */
    public static async getPromotionGrantedPackages(): Promise<{
        packages: PromotionGrantedPackageDto[];
    }> {
        return APIClient.request(
            `${this.basePath}/promotion-granted-packages`,
            { method: 'GET' }
        );
    }
}
```

---

## 2. CoinPackageOffersApi - Gestione Offerte

```typescript
export class CoinPackageOffersApi {
    private static basePath = 'coin-package-offers';

    /**
     * Lista tutte le offerte con filtri
     */
    public static async findAll(
        filter: CoinPackageOfferFilterDto = {}
    ): Promise<PaginatedCoinPackageOfferResponseDto> {
        return APIClient.request<PaginatedCoinPackageOfferResponseDto>(
            this.basePath,
            { method: 'GET', query: filter }
        );
    }

    /**
     * Solo offerte attualmente attive
     */
    public static async findActiveOffers(): Promise<CoinPackageOfferResponseDto[]> {
        return APIClient.request<CoinPackageOfferResponseDto[]>(
            `${this.basePath}/active`,
            { method: 'GET' }
        );
    }

    /**
     * Offerte per un pacchetto specifico
     */
    public static async findByPackage(
        packageId: string, 
        includeInactive: boolean = false
    ): Promise<CoinPackageOfferResponseDto[]> {
        return APIClient.request<CoinPackageOfferResponseDto[]>(
            `${this.basePath}/package/${packageId}`,
            { method: 'GET', query: { includeInactive } }
        );
    }

    /**
     * Dettaglio singola offerta
     */
    public static async findOne(id: string): Promise<CoinPackageOfferResponseDto> {
        return APIClient.request<CoinPackageOfferResponseDto>(
            `${this.basePath}/${id}`,
            { method: 'GET' }
        );
    }
}
```

---

## 3. Caricamento e Ordinamento Pacchetti

### 3.1 Fetch Iniziale

```typescript
const [packages, setPackages] = useState<PackageWithBestOfferDto[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const { user } = useHybridAuth();

useEffect(() => {
    let isMounted = true;

    const fetchPackages = async () => {
        try {
            if (!user?.getId()) {
                setLoading(false);
                return;
            }

            // Fetch tutti i pacchetti con migliore offerta
            const response = await CoinPackagesApi.getPackagesWithBestOffers();
            const allPackages: PackageWithBestOfferDto[] = response.packages || [];

            if (allPackages.length > 0 && isMounted) {
                // Ordina pacchetti
                const sortedPacks = sortPackages(allPackages);
                setPackages(sortedPacks);
            }

            setError(null);
        } catch (err) {
            if (isMounted) {
                setError('Failed to load coin packages. Please try again later.');
                console.error(err);
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };

    fetchPackages();
    return () => { isMounted = false };
}, [user]);
```

### 3.2 Ordinamento Pacchetti

```typescript
const sortPackages = (packages: PackageWithBestOfferDto[]): PackageWithBestOfferDto[] => {
    return packages.sort((a, b) => {
        // 1. Priorità: Strong_accent first (offerte speciali/promozioni)
        const aIsStrong = a.bestOffer?.card_style === 'Strong_accent';
        const bIsStrong = b.bestOffer?.card_style === 'Strong_accent';

        if (aIsStrong && !bIsStrong) return -1;
        if (!aIsStrong && bIsStrong) return 1;

        // 2. Poi ordina per prezzo finale (crescente)
        return calculateFinalPrice(a) - calculateFinalPrice(b);
    });
};
```

### 3.3 Calcolo Prezzo Finale

```typescript
const calculateFinalPrice = (pack: PackageWithBestOfferDto): number => {
    const originalAmount = Number(pack.package.amount);

    if (!pack.bestOffer) {
        return originalAmount;
    }

    const discount = Number(pack.bestOffer.discount) || 0;
    
    if (pack.bestOffer.is_percentage_discount) {
        // Sconto percentuale: $100 con 50% = $50
        return originalAmount * (100 - discount) / 100;
    }

    // Sconto fisso: $100 con $20 off = $80
    return originalAmount - discount;
};

// Formattazione per display
const formatPrice = (price: number): string => {
    return price.toLocaleString('en-US', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
};
```

---

## 4. ShopItem Component

### 4.1 Struttura Props

```typescript
interface ShopItemProps {
    pack: PackageWithBestOfferDto;
    index: number;
    onBuyClick: (pack: PackageWithBestOfferDto) => void;
    className?: string;
}
```

### 4.2 Mapping Preset Colori

```typescript
// Mappa preset badge a colori CSS
const mapPresetToColor = (preset: string): string => {
    const presetMap: Record<string, string> = {
        'accent_1': 'yellow',   // Giallo/oro
        'accent_2': 'purple',   // Viola
        'accent_3': 'green',    // Verde
        'accent_4': 'blue',     // Blu
    };
    return presetMap[preset] || 'blue';
};

// Stili per Top Badges (sopra la card)
const topBadgeStyles: Record<string, string> = {
    yellow: 'bg-[#F4D688] text-[#5C4220] rounded-full shadow-[0_2px_0_0_#A58636] uppercase',
    purple: 'bg-[#7B3A7F] text-white rounded-full shadow-[0_2px_0_0_#59215F] uppercase',
    blue: 'bg-[#3B82F6] text-white rounded-full shadow-[0_2px_0_0_#1f4c87] uppercase',
    green: 'bg-[#22C55E] text-white rounded-full shadow-[0_2px_0_0_#2e803f] uppercase',
};

// Configurazione Inner Badges (dentro la card)
const innerBadgeConfig = {
    green: { 
        icon: RocketIcon, 
        iconColor: '#abebce', 
        styles: 'bg-green-900/50 text-white border-green-500 shadow-green-500/20' 
    },
    purple: { 
        icon: DiscountIcon, 
        iconColor: '#f5bef9', 
        styles: 'bg-purple-900/50 text-purple-200 border-purple-500 shadow-purple-500/20' 
    },
    blue: { 
        icon: DiscountIcon, 
        iconColor: '#a9c9cb', 
        styles: 'bg-blue-900/50 text-blue-200 border-blue-500 shadow-blue-500/20' 
    },
    yellow: { 
        icon: DiscountIcon, 
        iconColor: '#ebd36b', 
        styles: 'bg-yellow-900/50 text-yellow-200 border-yellow-500 shadow-yellow-500/20' 
    },
    // ... altri colori
};
```

### 4.3 Schema Colori Panel

```typescript
// Determina lo schema colori del panel in base all'offerta
const getPanelColorScheme = (
    pack: PackageWithBestOfferDto
): 'purple' | 'light_blue' | 'blue' | 'gold' => {
    if (pack.bestOffer) {
        switch (pack.bestOffer.card_style) {
            case 'Strong_accent':
                return 'light_blue';  // Offerte speciali (evidenziate)
            case 'Accent':
                return 'blue';        // Offerte normali
            case 'Standard':
            default:
                return 'purple';      // Pacchetto base
        }
    }
    return 'blue'; // Default senza offerta
};
```

### 4.4 Render Top Badges

```typescript
const renderTopBadges = (pack: PackageWithBestOfferDto) => {
    // Priorità 1: Badge dall'offerta
    if (pack.bestOffer?.top_badges && pack.bestOffer.top_badges.length > 0) {
        return pack.bestOffer.top_badges.map((badge, index) => {
            const color = mapPresetToColor(badge.PRESET);
            const style = topBadgeStyles[color] || topBadgeStyles.purple;
            
            return (
                <div
                    key={index}
                    className={`inline-flex items-center font-display text-xs px-3 py-0.5 ${style}`}
                >
                    <span className="font-medium">{badge.TEXT}</span>
                </div>
            );
        });
    }

    // Priorità 2: Display tag del pacchetto
    if (pack.package.display_tag) {
        return (
            <div className={`inline-flex items-center font-display text-xs px-3 py-0.5 ${topBadgeStyles.blue}`}>
                <span className="font-medium">{pack.package.display_tag}</span>
            </div>
        );
    }

    return null;
};
```

### 4.5 Render Inner Badges

```typescript
const renderInnerBadges = (pack: PackageWithBestOfferDto) => {
    if (!pack.bestOffer?.inner_badges) return null;

    return pack.bestOffer.inner_badges.map((badge, index) => {
        const colorId = mapPresetToColor(badge.PRESET);
        const config = innerBadgeConfig[colorId] || innerBadgeConfig.blue;
        const Icon = config.icon;

        return (
            <div
                key={index}
                className={`inline-flex items-center rounded-full px-4 py-1 border ${config.styles}`}
            >
                <Icon width={12} height={12} color={config.iconColor} className="mr-1" />
                <span className="text-sm font-semibold text-white">{badge.TEXT}</span>
            </div>
        );
    });
};
```

### 4.6 Componente Completo ShopItem

```tsx
const ShopItem = ({ pack, onBuyClick, className }: ShopItemProps) => {
    return (
        <ZPanel 
            isClickable={false} 
            colorScheme={getPanelColorScheme(pack)} 
            className={cn("w-full p-0 relative", className)}
        >
            {/* Top Badges - Posizionati sopra la card */}
            <div className="absolute -top-2 left-3 flex items-center space-x-1 z-10">
                {renderTopBadges(pack)}
            </div>

            <div className="p-4 w-full">
                {/* Layout principale */}
                <div className="flex justify-between items-center gap-3">
                    {/* Colonna sinistra: Coin amounts */}
                    <div className="flex flex-col gap-4 mt-4 flex-grow">
                        {/* Gold Coins */}
                        <CoinDisplay 
                            coinType="gold" 
                            amount={pack.package.gc} 
                            additionalText={pack.bestOffer?.gc_additional_text} 
                        />
                        
                        {/* Sweep Coins */}
                        <CoinDisplay 
                            coinType="silver" 
                            amount={pack.package.sc} 
                            additionalText={pack.bestOffer?.sc_additional_text} 
                        />
                    </div>

                    {/* Colonna destra: Prezzi e pulsante */}
                    <div className="flex flex-col items-center justify-center min-h-32 w-36 flex-shrink-0">
                        {/* Prezzo originale barrato (se c'è offerta) */}
                        {pack.bestOffer && (
                            <div className="text-white text-base line-through mb-2 opacity-70">
                                ${formatPrice(Number(pack.package.amount))}
                            </div>
                        )}
                        
                        {/* Pulsante con prezzo finale */}
                        <ZButton
                            variant="gold"
                            className="w-full"
                            onClick={(e) => {
                                e.stopPropagation();
                                onBuyClick(pack);
                            }}
                        >
                            <span className="text-2xl">
                                ${calculateFinalPrice(pack)}
                            </span>
                        </ZButton>
                    </div>
                </div>

                {/* Inner Badges - Sotto i coins */}
                <div className="flex space-x-3 gap-2 mt-2 flex-wrap">
                    {renderInnerBadges(pack)}
                </div>
            </div>
        </ZPanel>
    );
};
```

---

## 5. CoinDisplay Component

```tsx
interface CoinDisplayProps {
    amount: number | string;
    coinType: 'gold' | 'silver';
    additionalText?: { 
        normal_text: string;   // Es. "+5,000"
        accent_text: string;   // Es. "BONUS COINS"
    };
}

const CoinDisplay = ({ amount, coinType, additionalText }: CoinDisplayProps) => {
    const coinName = coinType === 'gold' ? 'ZUNADO COINS' : 'SWEEP COINS';
    const CoinIcon = coinType === 'gold' ? GoldCoinIcon : SilverCoinIcon;

    return (
        <div className="flex items-center">
            <CoinIcon width={48} height={48} />
            
            <div className="flex flex-col ml-2">
                {/* Quantità e nome */}
                <div className="flex items-baseline">
                    <span className="text-white font-display text-xl">
                        {Number(amount).toLocaleString('en-US')}
                    </span>
                    <span className="text-white font-display text-xl ml-1">
                        {coinName}
                    </span>
                </div>
                
                {/* Testo aggiuntivo (se presente) */}
                {additionalText && (
                    <div className="flex items-baseline -mt-1">
                        <span className="text-white text-xs mr-1">
                            {additionalText.normal_text}
                        </span>
                        <span className="text-purple-300 text-xs font-display">
                            {additionalText.accent_text}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};
```

---

## 6. SelectedPackagePreview Component

Versione compatta per preview nel modal di pagamento:

```tsx
interface SelectedPackagePreviewProps {
    pack: PackageWithBestOfferDto;
    className?: string;
}

const SelectedPackagePreview = ({ pack, className }: SelectedPackagePreviewProps) => {
    return (
        <ZPanel 
            isClickable={false} 
            colorScheme={getPanelColorScheme(pack)} 
            className={cn("w-full p-0", className)}
        >
            {/* Top Badges */}
            <div className="absolute -top-2 left-3 flex items-center space-x-1 z-10">
                {renderTopBadges(pack)}
            </div>

            <div className="p-3 w-full">
                {/* Coins in riga */}
                <div className="flex space-x-2 mt-2">
                    <SmallCoinDisplay 
                        coinType="gold" 
                        amount={pack.package.gc} 
                        additionalText={pack.bestOffer?.gc_additional_text} 
                    />
                    <SmallCoinDisplay 
                        coinType="silver" 
                        amount={pack.package.sc} 
                        additionalText={pack.bestOffer?.sc_additional_text} 
                    />
                </div>

                {/* Badges e prezzi */}
                <div className="flex justify-between items-center mt-2">
                    <div className="flex space-x-2 gap-1 flex-wrap">
                        {renderInnerBadges(pack)}
                    </div>

                    <div className="flex flex-col items-end ml-2">
                        {pack.bestOffer && (
                            <span className="text-white text-xs line-through opacity-70">
                                ${formatPrice(Number(pack.package.amount))}
                            </span>
                        )}
                        <span className="text-purple-300 font-display text-lg font-bold">
                            ${calculateFinalPrice(pack)}
                        </span>
                    </div>
                </div>
            </div>
        </ZPanel>
    );
};
```

---

## 7. Esempio Completo: Pagina Get Coins

```tsx
'use client';

import { useState, useEffect } from 'react';
import { CoinPackagesApi, PackageWithBestOfferDto } from 'corebridge';
import { useHybridAuth } from '@/hooks/use-hybrid-auth';
import ShopItem from '@/components/zunado/shop/shop-item';
import SelectedPackagePreview from '@/components/zunado/shop/selected-package-preview';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function GetCoinsPage() {
    const [packages, setPackages] = useState<PackageWithBestOfferDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPackage, setSelectedPackage] = useState<PackageWithBestOfferDto | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { user } = useHybridAuth();

    // Carica pacchetti
    useEffect(() => {
        const fetchPackages = async () => {
            if (!user?.getId()) {
                setLoading(false);
                return;
            }

            try {
                const response = await CoinPackagesApi.getPackagesWithBestOffers();
                const allPackages = response.packages || [];

                // Ordina: Strong_accent first, poi per prezzo
                const sorted = allPackages.sort((a, b) => {
                    const aIsStrong = a.bestOffer?.card_style === 'Strong_accent';
                    const bIsStrong = b.bestOffer?.card_style === 'Strong_accent';

                    if (aIsStrong && !bIsStrong) return -1;
                    if (!aIsStrong && bIsStrong) return 1;

                    return calculateFinalPrice(a) - calculateFinalPrice(b);
                });

                setPackages(sorted);
            } catch (error) {
                console.error('Failed to load packages:', error);
                toast.error('Failed to load coin packages');
            } finally {
                setLoading(false);
            }
        };

        fetchPackages();
    }, [user]);

    // Handler click su pacchetto
    const handleBuyClick = (pack: PackageWithBestOfferDto) => {
        setSelectedPackage(pack);
        setIsModalOpen(true);
    };

    if (loading) {
        return <LoadingSkeleton />;
    }

    if (!user) {
        return <LoginPrompt />;
    }

    return (
        <div className="container mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-white mb-8">Get Coins</h1>

            {/* Griglia pacchetti */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packages.map((pack, index) => (
                    <ShopItem
                        key={pack.package.id}
                        pack={pack}
                        index={index}
                        onBuyClick={handleBuyClick}
                    />
                ))}
            </div>

            {/* Modal pagamento */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent>
                    {selectedPackage && (
                        <div className="space-y-6">
                            {/* Preview pacchetto selezionato */}
                            <SelectedPackagePreview pack={selectedPackage} />

                            {/* Metodi di pagamento */}
                            <PaymentMethodSelection 
                                package={selectedPackage}
                                onComplete={() => {
                                    setIsModalOpen(false);
                                    // Reload per aggiornare saldo
                                    window.location.reload();
                                }}
                            />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

// Utility
const calculateFinalPrice = (pack: PackageWithBestOfferDto): number => {
    const amount = Number(pack.package.amount);
    if (!pack.bestOffer) return amount;
    
    const discount = Number(pack.bestOffer.discount) || 0;
    return pack.bestOffer.is_percentage_discount 
        ? amount * (100 - discount) / 100
        : amount - discount;
};
```

---

## 8. Tipi di Offerte Speciali

### 8.1 Offerta Percentuale

```typescript
// Backend: discount=50, is_percentage_discount=true
// Pacchetto $20 → Prezzo finale $10
const pack: PackageWithBestOfferDto = {
    package: { amount: 20, gc: 10000, sc: 10 },
    bestOffer: {
        discount: 50,
        is_percentage_discount: true,
        card_style: 'Strong_accent',
        top_badges: [{ TEXT: '50% OFF', PRESET: 'accent_1' }],
        inner_badges: [{ TEXT: 'SAVE $10', PRESET: 'accent_3' }],
    }
};
```

### 8.2 Offerta Valore Fisso

```typescript
// Backend: discount=5, is_percentage_discount=false
// Pacchetto $20 → Prezzo finale $15
const pack: PackageWithBestOfferDto = {
    package: { amount: 20, gc: 10000, sc: 10 },
    bestOffer: {
        discount: 5,
        is_percentage_discount: false,
        card_style: 'Accent',
        top_badges: [{ TEXT: '$5 OFF', PRESET: 'accent_2' }],
    }
};
```

### 8.3 Offerta con Bonus Coins

```typescript
// Offerta che aggiunge bonus coins (mostrato con additional_text)
const pack: PackageWithBestOfferDto = {
    package: { amount: 10, gc: 5000, sc: 5 },
    bestOffer: {
        discount: 0,
        is_percentage_discount: false,
        card_style: 'Accent',
        gc_additional_text: {
            normal_text: '+2,500',
            accent_text: 'BONUS COINS'
        },
        sc_additional_text: {
            normal_text: '+3 FREE',
            accent_text: 'SWEEP COINS'
        },
    }
};
```

### 8.4 Offerta da Promozione Utente

```typescript
// Pacchetto concesso tramite promozione (es. welcome bonus)
const pack: PackageWithBestOfferDto = {
    package: { amount: 5, gc: 3000, sc: 3 },
    bestOffer: {
        discount: 100,              // 100% off = gratuito
        is_percentage_discount: true,
        card_style: 'Strong_accent',
        top_badges: [{ TEXT: 'FREE', PRESET: 'accent_3' }],
    },
    isPromotionGranted: true,
    grantDetails: [{
        promotionTitle: 'Welcome Bonus',
        maxPurchases: 1,
        remainingPurchases: 1,
        expiresAt: new Date('2024-12-31'),
    }],
    totalRemainingPurchases: 1,
};
```

---

## 9. Checklist Implementazione

### API Layer
- [ ] Implementa `CoinPackagesApi.getPackagesWithBestOffers()`
- [ ] Implementa `CoinPackageOffersApi.findActiveOffers()`
- [ ] Definisci tutti i DTOs (PackageWithBestOfferDto, etc.)

### Componenti UI
- [ ] Crea `ShopItem` component con supporto offerte
- [ ] Crea `CoinDisplay` per mostrare quantità coins
- [ ] Crea `SelectedPackagePreview` per modal pagamento
- [ ] Implementa `ZPanel` con colorScheme dinamico
- [ ] Crea icone `GoldCoin` e `SilverCoin`

### Logica Business
- [ ] Implementa `calculateFinalPrice()` per sconti
- [ ] Implementa ordinamento pacchetti (Strong_accent first)
- [ ] Gestisci `additional_text` per bonus coins
- [ ] Gestisci `top_badges` e `inner_badges`
- [ ] Mappa preset colori a stili CSS

### Offerte Speciali
- [ ] Supporta sconti percentuali
- [ ] Supporta sconti valore fisso
- [ ] Mostra prezzo originale barrato
- [ ] Evidenzia offerte Strong_accent
- [ ] Gestisci pacchetti da promozioni utente
- [ ] Mostra acquisti rimanenti (se limitati)

### Testing
- [ ] Testa display pacchetti senza offerte
- [ ] Testa display pacchetti con sconto %
- [ ] Testa display pacchetti con sconto fisso
- [ ] Testa pacchetti da promozioni
- [ ] Testa responsive (mobile/desktop)
