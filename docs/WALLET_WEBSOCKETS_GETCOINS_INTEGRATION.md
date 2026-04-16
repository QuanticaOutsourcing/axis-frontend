# Wallet, WebSockets & Get Coins Integration Guide

Questa guida documenta l'integrazione del sistema wallet, notifiche realtime via WebSocket e la pagina "Get Coins" per l'acquisto di pacchetti.

## Architettura Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js + Redux)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Redux Store                                   │   │
│  │  ┌──────────────────┐    ┌──────────────────────────────────────┐   │   │
│  │  │   walletSlice    │    │         notificationSlice            │   │   │
│  │  │  - GCAmount      │    │  - notifications[]                   │   │   │
│  │  │  - SCAmount      │    │  - isConnected                       │   │   │
│  │  │  - lastUpdated   │    │  - unseenCount                       │   │   │
│  │  └──────────────────┘    └──────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                           ▲                      ▲                          │
│                           │                      │                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    RealtimeBridge Component                          │   │
│  │                                                                      │   │
│  │  useRealtimeWalletUpdates() ─────────► dispatch(setGCAmount/SC)     │   │
│  │  useRealtimeMyWallets() ─────────────► dispatch(setGCAmount/SC)     │   │
│  │  useRealtimeNotifications() ─────────► dispatch(addNotification)    │   │
│  │  useRealtimeUnseenCount() ───────────► dispatch(setUnseenCount)     │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                           ▲                                                 │
│                           │ WebSocket                                       │
│                           │                                                 │
└───────────────────────────┼─────────────────────────────────────────────────┘
                            │
┌───────────────────────────┼─────────────────────────────────────────────────┐
│                    COREBRIDGE REALTIME                                      │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    RealtimeClient (Socket.io)                        │   │
│  │                                                                      │   │
│  │  Message Types:                                                      │   │
│  │  - WALLET_UPDATE ────────► { currencyName, newBalance, oldBalance } │   │
│  │  - MY_WALLETS ───────────► { wallet_values[] }                      │   │
│  │  - NOTIFICATION ─────────► { id, title, message, type, ... }        │   │
│  │  - UNSEEN_COUNT ─────────► number                                   │   │
│  │  - CONNECTION_REPLACED ──► { reason }                               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                            │
                            ▼ wss://
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND API                                       │
│                                                                             │
│  WALLETS:                                                                   │
│  GET  /wallets/me               - Wallet utente corrente                   │
│  GET  /wallet-values/me         - Valori wallet (GC, SC, redeemable)       │
│                                                                             │
│  COIN PACKAGES:                                                             │
│  GET  /coin-packages            - Lista pacchetti                          │
│  GET  /coin-packages/packages-with-best-offers - Pacchetti con offerte    │
│                                                                             │
│  PAYMENTS:                                                                  │
│  POST /api/v1/payment           - Pagamento con carta (Evervault)         │
│  POST /api/v1/payments/link-money - Pagamento ACH (Link Money)            │
│  GET  /api/v1/payment/eligibility - Check eligibilità acquisto            │
│                                                                             │
│  WEBSOCKET:                                                                 │
│  wss://api.domain.com           - Realtime updates                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Wallet System

### 1.1 Redux Wallet Slice

```typescript
// lib/redux/slices/walletSlice.ts

interface WalletState {
  GCAmount: number;    // Gold Coins (solo per giocare)
  SCAmount: number;    // Sweep Coins (riscattabili)
  lastUpdated?: string;
  error?: string | null;
}

const initialState: WalletState = {
  GCAmount: 0,
  SCAmount: 0,
  lastUpdated: undefined,
  error: null,
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    // Set balances from server data
    updateWallets: (state, action: PayloadAction<ServerWallet[]>) => {
      const wallets = action.payload;
      const gcWallet = wallets.find(w => w.currencyCode === 'GC');
      const scWallet = wallets.find(w => w.currencyCode === 'SC');
      
      if (gcWallet) state.GCAmount = gcWallet.balance;
      if (scWallet) state.SCAmount = scWallet.balance;
      state.lastUpdated = new Date().toISOString();
    },

    // Direct setters (usati da WebSocket updates)
    setGCAmount: (state, action: PayloadAction<number>) => {
      state.GCAmount = action.payload;
    },
    
    setSCAmount: (state, action: PayloadAction<number>) => {
      state.SCAmount = action.payload;
    },
    
    // Utilities
    addGCAmount: (state, action: PayloadAction<number>) => {
      state.GCAmount += action.payload;
    },
    
    subtractSCAmount: (state, action: PayloadAction<number>) => {
      state.SCAmount = Math.max(0, state.SCAmount - action.payload);
    },
    
    resetWallet: (state) => {
      state.GCAmount = 0;
      state.SCAmount = 0;
      state.lastUpdated = undefined;
    },
  },
});

// Selectors
export const selectGCAmount = (state: { wallet: WalletState }) => state.wallet.GCAmount;
export const selectSCAmount = (state: { wallet: WalletState }) => state.wallet.SCAmount;
export const selectWallet = (state: { wallet: WalletState }) => ({
  GCAmount: state.wallet.GCAmount,
  SCAmount: state.wallet.SCAmount,
});
```

### 1.2 WalletValuesApi

```typescript
// CoreBridge/src/api/WalletValuesApi.ts

export interface WalletValueResponseDto {
  id: string;
  value?: number;           // Saldo disponibile
  redeemable?: number;      // Saldo riscattabile (per SC)
  currency?: {
    id: string;
    name: string;           // "GC", "FC" (SC), etc.
    display_name: string;
    icon: string;
  };
  total?: number;           // value + redeemable
}

export class WalletValuesApi {
  /**
   * Recupera i wallet values dell'utente corrente
   */
  public static async findMyWalletValues(): Promise<WalletValueResponseDto[]> {
    return APIClient.request<WalletValueResponseDto[]>(
      'wallet-values/me',
      { method: 'GET' }
    );
  }
}
```

### 1.3 Esempio Utilizzo Wallet Values

```typescript
// Carica saldo wallet
const loadWalletBalances = async () => {
  try {
    const walletValues = await WalletValuesApi.findMyWalletValues();
    
    // Trova GC (Gold Coins)
    const gcWallet = walletValues.find(v => v.currency?.name === 'GC');
    const gcBalance = (gcWallet?.value || 0) + (gcWallet?.redeemable || 0);
    
    // Trova SC/FC (Sweep Coins)
    const scWallet = walletValues.find(v => v.currency?.name === 'FC');
    const scBalance = (scWallet?.value || 0) + (scWallet?.redeemable || 0);
    
    // Aggiorna Redux
    dispatch(setGCAmount(gcBalance));
    dispatch(setSCAmount(scBalance));
    
  } catch (error) {
    console.error('Failed to load wallet balances:', error);
  }
};
```

---

## 2. WebSocket Realtime System

### 2.1 RealtimeClient (CoreBridge)

```typescript
// CoreBridge/src/realtime/client.ts

export interface RealtimeClientOptions {
  transports?: ('websocket' | 'polling')[];
  withCredentials?: boolean;
  sessionToken?: string;  // Token JWT per autenticazione
}

export class RealtimeClient {
  private socket: Socket | null = null;

  constructor(baseUrl?: string, options?: RealtimeClientOptions) {
    // Usa URL API o window.location.origin
    this.baseUrl = baseUrl || APIClient.getBaseUrl?.() || '';
    this.sessionToken = options?.sessionToken || null;
  }

  /**
   * Connette al WebSocket
   * @param userId - Deprecato, usa sessionToken
   * @param sessionToken - Token JWT per autenticazione (raccomandato)
   */
  connect(userId?: string, sessionToken?: string): void {
    if (sessionToken) {
      this.sessionToken = sessionToken;
    }

    // Socket.io con autenticazione
    const socketOptions: any = {
      transports: ['websocket'],
      withCredentials: true,
    };

    if (this.sessionToken) {
      socketOptions.auth = { token: this.sessionToken };
    }

    this.socket = io(this.normalizeToWsScheme(this.baseUrl), socketOptions);
    
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  /**
   * Subscribe a wallet updates
   */
  subscribeWalletUpdates(handler: (payload: WalletUpdatedPayload) => void): () => void {
    return this.onMessage((msg) => {
      if (msg.type === RealtimeMessageType.WALLET_UPDATE) {
        handler(msg.payload as WalletUpdatedPayload);
      }
    });
  }

  /**
   * Richiede i wallet completi via WebSocket
   */
  requestMyWallets(): void {
    this.send({
      type: RealtimeMessageType.GET_MY_WALLETS,
      payload: null,
    });
  }
}
```

### 2.2 Realtime Message Types

```typescript
// CoreBridge/src/realtime/types.ts

export enum RealtimeMessageType {
  // Connection
  REGISTER = 'register',
  REGISTER_ACK = 'register_ack',
  CONNECTION_REPLACED = 'connection_replaced',
  CONNECTION_TERMINATED = 'connection_terminated',
  
  // Notifications
  NOTIFICATION = 'notification',
  NOTIFICATIONS_BUFFER = 'notifications',
  UNSEEN_NOTIFICATIONS_COUNT = 'unseen_notifications_count',
  GET_UNSEEN_NOTIFICATIONS_COUNT = 'get_unseen_notifications_count',
  MARK_AS_SEEN = 'mark_as_seen',
  MARK_ALL_AS_SEEN = 'mark_all_as_seen',
  
  // Wallets
  GET_MY_WALLETS = 'get_my_wallets',
  MY_WALLETS = 'my_wallets',
  WALLETS_ERROR = 'wallets_error',
  WALLET_UPDATE = 'wallet_update',
  
  // Other
  SPIN_WHEEL_CHECK = 'spin_wheel_check',
}

// Payload per wallet update (singolo aggiornamento)
export interface WalletUpdatedPayload {
  currencyName: string;    // "GC", "FC", "SC"
  newBalance: number;
  oldBalance?: number;
  change?: number;
}

// Payload per my_wallets (tutti i wallet)
export interface MyWalletsPayload {
  wallet_values: Array<{
    value: number;
    redeemable: number;
    currency?: {
      name: string;
      display_name: string;
    };
  }>;
}

// Payload notifica
export interface NotificationPayload {
  id: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  read: boolean;
  data?: Record<string, any>;
}
```

### 2.3 React Hooks per Realtime

```typescript
// CoreBridge/src/realtime/react.tsx

/**
 * Hook per ricevere aggiornamenti wallet singoli
 */
export function useRealtimeWalletUpdates(
  onUpdate: (w: WalletUpdatedPayload) => void, 
  deps: React.DependencyList = []
) {
  const { client } = useRealtime();
  
  useEffect(() => {
    if (!client) return;
    
    const off = client.subscribeWalletUpdates((w) => {
      console.log('[WS] Wallet update received:', w);
      onUpdate(w);
    });
    
    return () => off?.();
  }, [client, ...deps]);
}

/**
 * Hook per ricevere snapshot completo wallets
 */
export function useRealtimeMyWallets(
  onWallets: (payload: MyWalletsPayload) => void,
  deps: React.DependencyList = []
) {
  const { client } = useRealtime();
  
  useEffect(() => {
    if (!client) return;
    
    const off = client.onMessage((msg) => {
      if (msg.type === RealtimeMessageType.MY_WALLETS) {
        onWallets(msg.payload as MyWalletsPayload);
      }
    });
    
    return () => off?.();
  }, [client, ...deps]);
}

/**
 * Hook per ricevere notifiche realtime
 */
export function useRealtimeNotifications(
  onNotification: (n: NotificationPayload) => void,
  deps: React.DependencyList = []
) {
  const { client } = useRealtime();
  
  useEffect(() => {
    if (!client) return;
    
    const off = client.subscribeNotifications((n) => {
      console.log('[WS] Notification received:', n);
      onNotification(n);
    });
    
    return () => off?.();
  }, [client, ...deps]);
}

/**
 * Hook per conteggio notifiche non viste
 */
export function useRealtimeUnseenCount(
  onCount: (count: number) => void,
  deps: React.DependencyList = []
) {
  const { client } = useRealtime();
  
  useEffect(() => {
    if (!client) return;
    
    const off = client.subscribeUnseenCount((count) => {
      onCount(typeof count === 'number' ? count : count.count);
    });
    
    return () => off?.();
  }, [client, ...deps]);
}
```

### 2.4 RealtimeBridge Component

```typescript
// components/context/RealTimeBridge.tsx

'use client';

import { useAppDispatch } from '@/lib/redux/hooks';
import { setGCAmount, setSCAmount } from '@/lib/redux/slices/walletSlice';
import { addNotification, setUnseenCount } from '@/lib/redux/slices/notificationSlice';
import {
  useRealtime,
  useRealtimeWalletUpdates,
  useRealtimeMyWallets,
  useRealtimeNotifications,
  useRealtimeUnseenCount,
} from 'corebridge/realtime';

export function RealtimeBridge() {
  const dispatch = useAppDispatch();
  const { client } = useRealtime();

  // === WALLET UPDATES (singoli aggiornamenti) ===
  useRealtimeWalletUpdates((w) => {
    console.log('[RealtimeBridge] Wallet update:', w);
    
    if (w.currencyName === 'GC') {
      dispatch(setGCAmount(w.newBalance));
    } else if (w.currencyName === 'FC' || w.currencyName === 'SC') {
      dispatch(setSCAmount(w.newBalance));
    }
  }, [client]);

  // === MY WALLETS (snapshot completo) ===
  useRealtimeMyWallets((payload) => {
    console.log('[RealtimeBridge] My wallets snapshot:', payload);
    
    const gcWallet = payload.wallet_values.find(
      (wv) => wv.currency?.name === 'GC'
    );
    const scWallet = payload.wallet_values.find(
      (wv) => wv.currency?.name === 'FC'
    );

    const gcAmount = (gcWallet?.value || 0) + (gcWallet?.redeemable || 0);
    const scAmount = (scWallet?.value || 0) + (scWallet?.redeemable || 0);

    dispatch(setGCAmount(gcAmount));
    dispatch(setSCAmount(scAmount));
  }, [client]);

  // === NOTIFICATIONS ===
  useRealtimeNotifications((notification) => {
    console.log('[RealtimeBridge] Notification:', notification);
    
    dispatch(addNotification({
      id: notification.id,
      message: notification.message,
      type: notification.type as 'info' | 'success' | 'warning' | 'error',
      timestamp: notification.createdAt,
    }));
    
    // Mostra toast per notifiche importanti
    if (notification.type === 'success') {
      toast.success(notification.message);
    }
  }, [client]);

  // === UNSEEN COUNT ===
  useRealtimeUnseenCount((count) => {
    dispatch(setUnseenCount(count));
  }, [client]);

  return null; // Componente invisibile
}
```

---

## 3. Notification System

### 3.1 Redux Notification Slice

```typescript
// lib/redux/slices/notificationSlice.ts

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

interface NotificationState {
  notifications: Notification[];
  isConnected: boolean;
  unseenCount: number;
}

export const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    notifications: [],
    isConnected: false,
    unseenCount: 0,
  },
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'read'>>) => {
      state.notifications.push({
        ...action.payload,
        read: false,
      });
    },

    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) notification.read = true;
    },

    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
    },

    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },

    setUnseenCount: (state, action: PayloadAction<number>) => {
      state.unseenCount = action.payload;
    },

    resetNotifications: (state) => {
      state.notifications = [];
      state.isConnected = false;
      state.unseenCount = 0;
    },
  },
});

// Selectors
export const selectUnseenCount = (state) => state.notifications.unseenCount;
export const selectConnectionStatus = (state) => state.notifications.isConnected;
```

---

## 4. Get Coins Page

### 4.1 CoinPackagesApi

```typescript
// CoreBridge/src/api/CoinPackagesApi.ts

export interface CoinPackageResponseDto {
  id: string;
  name: string;
  amount: number;         // Prezzo in USD
  currency: string;       // "USD"
  gc: number;             // Gold Coins inclusi
  sc: number;             // Sweep Coins inclusi
  image: string;
  display_tag?: string;   // "BEST VALUE", "POPULAR", etc.
  visible: boolean;
}

export interface AvailableOfferResponseDto {
  id: string;
  package: string;
  discount?: number;
  is_percentage_discount: boolean;
  is_perpetual: boolean;
  from?: Date;
  to?: Date;
  image?: string;
  description?: string;
  card_style?: CardStyle;
  top_badges?: TopBadge[];
  inner_badges?: InnerBadge[];
}

export interface PackageWithBestOfferDto {
  package: CoinPackageResponseDto;
  bestOffer: AvailableOfferResponseDto | null;
  isPromotionGranted?: boolean;
  grantDetails?: GrantedCoinPackageDto[];
  totalRemainingPurchases?: number;
  hasActiveOffer?: boolean;
}

export class CoinPackagesApi {
  /**
   * Recupera tutti i pacchetti con la migliore offerta disponibile
   */
  public static async getPackagesWithBestOffers(): Promise<{
    packages: PackageWithBestOfferDto[];
  }> {
    return APIClient.request('/coin-packages/packages-with-best-offers', {
      method: 'GET',
    });
  }

  /**
   * Recupera offerte disponibili per un pacchetto
   */
  public static async getAvailableOffersForPackage(
    packageId: string
  ): Promise<{ offers: AvailableOfferResponseDto[] }> {
    return APIClient.request(`/coin-packages/available-offers/${packageId}`, {
      method: 'GET',
    });
  }

  /**
   * Recupera pacchetti assegnati tramite promozioni
   */
  public static async getPromotionGrantedPackages(): Promise<{
    packages: PromotionGrantedPackageDto[];
  }> {
    return APIClient.request('/coin-packages/promotion-granted-packages', {
      method: 'GET',
    });
  }
}
```

### 4.2 Payment API

```typescript
// CoreBridge/src/api/PaymentApi.ts

export interface CreatePaymentDto {
  encryptedData: string;  // Dati carta criptati con Evervault
}

export interface DecryptedPaymentData {
  coinPackageId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardHolder: string;
  isOffer?: boolean;
}

export interface EligibilityResponseDto {
  eligible: boolean;
  reason?: string;
  dailyLimit?: number;
  remainingLimit?: number;
}

export class PaymentApi {
  /**
   * Processa pagamento con carta (dati criptati Evervault)
   */
  public static async create(data: CreatePaymentDto): Promise<any> {
    return APIClient.request('/api/v1/payment', {
      method: 'POST',
      body: data,
    });
  }

  /**
   * Verifica eligibilità utente per acquisto
   */
  public static async checkEligibility(amount?: number): Promise<EligibilityResponseDto> {
    return APIClient.request('/api/v1/payment/eligibility', {
      method: 'GET',
      query: amount !== undefined ? { amount } : {},
    });
  }
}
```

### 4.3 GetCoinsClientContent Component

```typescript
// app/(protected)/get-coins/GetCoinsClientContent.tsx

'use client';

import { useState, useEffect, useRef } from 'react';
import { useHybridAuth } from '@/hooks/use-hybrid-auth';
import { CoinPackagesApi, PackageWithBestOfferDto, APIClient } from 'corebridge';
import { useRealtimeNotifications } from 'corebridge/realtime';
import { EvervaultPaymentForm } from '@/components/payment/EvervaultPaymentForm';
import { toast } from 'sonner';

type PaymentMethod = 'Bank' | 'CreditCard';

export default function GetCoinsClientContent() {
  const [packages, setPackages] = useState<PackageWithBestOfferDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<PackageWithBestOfferDto | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank');
  const [step, setStep] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { user } = useHybridAuth();
  const selectedPackageRef = useRef<PackageWithBestOfferDto | null>(null);

  // Mantieni ref aggiornato per WebSocket
  useEffect(() => {
    selectedPackageRef.current = selectedPackage;
  }, [selectedPackage]);

  // === CARICA PACCHETTI ===
  useEffect(() => {
    const loadPackages = async () => {
      try {
        setLoading(true);
        const response = await CoinPackagesApi.getPackagesWithBestOffers();
        setPackages(response.packages);
      } catch (error) {
        console.error('Failed to load packages:', error);
        toast.error('Failed to load coin packages');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadPackages();
    }
  }, [user]);

  // === WEBSOCKET: Ascolta conferma pagamento ===
  useRealtimeNotifications((notification) => {
    // Controlla se è una notifica di pagamento completato
    if (
      notification.type === 'purchase_completed' ||
      notification.message?.includes('purchase') ||
      notification.message?.includes('payment')
    ) {
      console.log('[GetCoins] Payment notification received:', notification);
      
      // Chiudi modal e mostra successo
      setIsProcessing(false);
      setSelectedPackage(null);
      setStep(0);
      
      toast.success('Payment completed successfully!');
      
      // Ricarica pacchetti (per aggiornare remaining purchases se promozione)
      CoinPackagesApi.getPackagesWithBestOffers().then(r => setPackages(r.packages));
    }
  }, []);

  // === SELEZIONA PACCHETTO ===
  const handleSelectPackage = (pkg: PackageWithBestOfferDto) => {
    setSelectedPackage(pkg);
    setStep(1); // Mostra selezione metodo pagamento
  };

  // === PAGAMENTO BANK (Link Money ACH) ===
  const handleBankPayment = async () => {
    if (!selectedPackage) return;
    
    setIsProcessing(true);
    try {
      const response = await APIClient.request('/api/v1/payments/link-money', {
        method: 'POST',
        body: {
          coinPackageId: selectedPackage.bestOffer?.id || selectedPackage.package.id,
          isOffer: selectedPackage.bestOffer !== null,
        },
      }) as { url?: string };

      // Redirect a Link Money
      if (response.url) {
        window.location.href = response.url;
      }
    } catch (error) {
      console.error('Bank payment failed:', error);
      toast.error('Failed to initiate bank payment');
      setIsProcessing(false);
    }
  };

  // === PAGAMENTO CARTA (Evervault) ===
  const handleCardPaymentSuccess = (response: { transactionId: string }) => {
    console.log('[GetCoins] Card payment success:', response);
    
    setIsProcessing(false);
    setSelectedPackage(null);
    setStep(0);
    
    toast.success('Payment completed!');
  };

  const handleCardPaymentError = (error: string) => {
    console.error('[GetCoins] Card payment error:', error);
    toast.error(error || 'Payment failed');
    setIsProcessing(false);
  };

  // === CALCOLA PREZZO ===
  const getPrice = (pkg: PackageWithBestOfferDto): number => {
    if (pkg.bestOffer?.discount) {
      if (pkg.bestOffer.is_percentage_discount) {
        return pkg.package.amount * (1 - pkg.bestOffer.discount / 100);
      }
      return pkg.package.amount - pkg.bestOffer.discount;
    }
    return pkg.package.amount;
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">Get Coins</h1>

      {/* STEP 0: Griglia pacchetti */}
      {step === 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {packages.map((pkg) => (
            <ShopItem
              key={pkg.package.id}
              package={pkg}
              onClick={() => handleSelectPackage(pkg)}
            />
          ))}
        </div>
      )}

      {/* STEP 1: Selezione metodo pagamento */}
      {step === 1 && selectedPackage && (
        <div className="max-w-md mx-auto">
          <SelectedPackagePreview package={selectedPackage} />
          
          <div className="mt-6 space-y-4">
            <h3 className="text-xl font-semibold">Select Payment Method</h3>
            
            <button
              onClick={() => setPaymentMethod('Bank')}
              className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
                paymentMethod === 'Bank' ? 'border-green-500 bg-green-500/10' : ''
              }`}
            >
              🏦 Bank Transfer (ACH)
            </button>
            
            <button
              onClick={() => setPaymentMethod('CreditCard')}
              className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
                paymentMethod === 'CreditCard' ? 'border-green-500 bg-green-500/10' : ''
              }`}
            >
              💳 Credit/Debit Card
            </button>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Form pagamento */}
      {step === 2 && selectedPackage && (
        <div className="max-w-md mx-auto">
          {paymentMethod === 'Bank' ? (
            <div className="text-center">
              <p className="mb-6">You will be redirected to Link Money to complete your payment.</p>
              <button
                onClick={handleBankPayment}
                disabled={isProcessing}
                className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-lg"
              >
                {isProcessing ? 'Processing...' : `Pay $${getPrice(selectedPackage).toFixed(2)}`}
              </button>
            </div>
          ) : (
            <EvervaultPaymentForm
              coinPackageId={selectedPackage.bestOffer?.id || selectedPackage.package.id}
              isOffer={selectedPackage.bestOffer !== null}
              amount={getPrice(selectedPackage)}
              onSuccess={handleCardPaymentSuccess}
              onError={handleCardPaymentError}
            />
          )}
        </div>
      )}
    </div>
  );
}
```

### 4.4 Evervault Payment Form

```typescript
// components/payment/EvervaultPaymentForm.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card } from '@evervault/react';
import { APIClient } from 'corebridge';

interface EvervaultPaymentFormProps {
  coinPackageId: string;
  isOffer?: boolean;
  amount: number;
  onSuccess?: (response: { transactionId: string }) => void;
  onError?: (error: string) => void;
}

interface EvervaultCardData {
  card: {
    number: string | null;
    cvc: string | null;
    expiry: { month: string | null; year: string | null };
  };
  isValid: boolean;
  isComplete: boolean;
  errors: { number?: string; cvc?: string; expiry?: string } | null;
}

export default function EvervaultPaymentForm({
  coinPackageId,
  isOffer = false,
  amount,
  onSuccess,
  onError,
}: EvervaultPaymentFormProps) {
  const [cardData, setCardData] = useState<EvervaultCardData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finixSessionId, setFinixSessionId] = useState<string>('');

  // Genera session ID per fraud detection (Finix)
  useEffect(() => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      setFinixSessionId(crypto.randomUUID());
    }
  }, []);

  // Inizializza Finix per fraud detection
  useEffect(() => {
    if (window.Finix && finixSessionId) {
      const environment = process.env.NEXT_PUBLIC_FINIX_ENVIRONMENT || 'sandbox';
      const merchantId = process.env.NEXT_PUBLIC_FINIX_MERCHANT_ID;
      
      const auth = window.Finix.Auth(environment, merchantId);
      auth.getSessionKey({
        sessionKey: finixSessionId
      });
    }
  }, [finixSessionId]);

  // Handle card data change
  const handleCardChange = useCallback((data: EvervaultCardData) => {
    setCardData(data);
    setError(null);
  }, []);

  // Process payment
  const handleSubmit = async () => {
    if (!cardData?.isValid || !cardData?.isComplete) {
      setError('Please complete all card fields');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Invia dati criptati al backend
      // Evervault cripta automaticamente i dati della carta
      const response = await APIClient.request('/api/v1/payment', {
        method: 'POST',
        body: {
          encryptedData: JSON.stringify({
            coinPackageId,
            cardNumber: cardData.card.number,
            cardExpiry: `${cardData.card.expiry.month}/${cardData.card.expiry.year}`,
            cardCvv: cardData.card.cvc,
            isOffer,
            finixFraudSessionId: finixSessionId,
          }),
        },
      });

      onSuccess?.({ transactionId: response.transactionId });
    } catch (err: any) {
      const errorMessage = err.message || 'Payment failed';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Evervault Card Component */}
      <Card onChange={handleCardChange} />

      {error && (
        <div className="text-red-500 text-sm">{error}</div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isProcessing || !cardData?.isValid}
        className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg"
      >
        {isProcessing ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
      </button>

      <p className="text-xs text-gray-400 text-center">
        🔒 Secured by Evervault encryption
      </p>
    </div>
  );
}
```

---

## 5. Setup e Configurazione

### 5.1 Provider Setup (layout.tsx)

```tsx
// app/layout.tsx

import { ReduxProvider } from '@/components/redux/ReduxProvider';
import { EvervaultProviderWrapper } from '@/components/providers/EvervaultProviderWrapper';
import { RealtimeWrapper } from 'corebridge/realtime';
import { RealtimeBridge } from '@/components/context/RealTimeBridge';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <ReduxProvider>
          <EvervaultProviderWrapper>
            <RealtimeWrapper>
              {/* RealtimeBridge connette WebSocket a Redux */}
              <RealtimeBridge />
              {children}
            </RealtimeWrapper>
          </EvervaultProviderWrapper>
        </ReduxProvider>
      </body>
    </html>
  );
}
```

### 5.2 Variabili d'Ambiente

```env
# API Backend
NEXT_PUBLIC_API_URL=https://api.tuodominio.com

# Evervault (payment form encryption)
NEXT_PUBLIC_EVERVAULT_TEAM_ID=team_xxxxxxxxxx
NEXT_PUBLIC_EVERVAULT_APP_ID=app_xxxxxxxxxx

# Finix (fraud detection - optional)
NEXT_PUBLIC_FINIX_ENVIRONMENT=sandbox
NEXT_PUBLIC_FINIX_MERCHANT_ID=MUxxxxxxxxxx
```

---

## 6. Flow Completi

### 6.1 Flow Aggiornamento Wallet Realtime

```
1. Utente effettua azione (acquisto, bonus, gioco)
   ↓
2. Backend processa transazione
   ↓
3. Backend invia WALLET_UPDATE via WebSocket
   {
     type: "wallet_update",
     payload: { currencyName: "GC", newBalance: 15000, oldBalance: 10000 }
   }
   ↓
4. RealtimeClient riceve messaggio
   ↓
5. useRealtimeWalletUpdates() chiama handler
   ↓
6. RealtimeBridge dispatch(setGCAmount(15000))
   ↓
7. Redux store aggiorna walletSlice.GCAmount
   ↓
8. Componenti React ri-renderizzano con nuovo saldo
```

### 6.2 Flow Acquisto Coin Package

```
1. Utente va su /get-coins
   ↓
2. Frontend carica pacchetti via CoinPackagesApi.getPackagesWithBestOffers()
   ↓
3. Utente seleziona pacchetto
   ↓
4. Utente sceglie metodo pagamento:
   
   === BANK (Link Money) ===
   ├── POST /api/v1/payments/link-money
   ├── Redirect a Link Money
   ├── Utente completa pagamento
   ├── Redirect back con callback
   └── Backend conferma via WebSocket NOTIFICATION
   
   === CREDIT CARD (Evervault) ===
   ├── Utente compila form carta (dati criptati)
   ├── POST /api/v1/payment con encryptedData
   ├── Backend decripta e processa con Finix
   └── Risposta immediata o WebSocket NOTIFICATION
   ↓
5. Frontend riceve conferma
   ↓
6. Backend invia WALLET_UPDATE via WebSocket
   ↓
7. Redux aggiorna saldo GC/SC
   ↓
8. UI mostra nuovo saldo
```

---

## 7. Checklist Implementazione

### Redux Store
- [ ] Configura walletSlice con GCAmount e SCAmount
- [ ] Configura notificationSlice con unseenCount
- [ ] Aggiungi selectors per accedere ai dati

### WebSocket
- [ ] Configura RealtimeWrapper nel layout
- [ ] Implementa RealtimeBridge component
- [ ] Connetti hooks a Redux dispatch
- [ ] Gestisci reconnection e errors

### Get Coins Page
- [ ] Implementa caricamento pacchetti
- [ ] Crea UI per selezione pacchetto
- [ ] Implementa selezione metodo pagamento
- [ ] Integra EvervaultPaymentForm per carte
- [ ] Gestisci redirect Link Money per bank
- [ ] Ascolta WebSocket per conferma pagamento

### Wallet Display
- [ ] Crea componente WalletDisplay
- [ ] Connetti a Redux selectors
- [ ] Aggiorna in tempo reale via WebSocket

### Testing
- [ ] Testa flow completo acquisto
- [ ] Verifica aggiornamento realtime wallet
- [ ] Testa reconnection WebSocket
- [ ] Verifica gestione errori pagamento
