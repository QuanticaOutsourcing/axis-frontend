# Transaction History Integration Guide

This document provides a comprehensive guide for integrating the Transaction History feature into an external frontend application. It covers the API layer, React hooks, UI components, and the complete data flow.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [API Layer](#api-layer)
   - [TransactionsApi](#transactionsapi)
   - [TransactionTypesApi](#transactiontypesapi)
   - [CurrenciesApi](#currenciesapi)
3. [Data Types & DTOs](#data-types--dtos)
4. [Transaction Types](#transaction-types)
5. [React Hook: useTransactions](#react-hook-usetransactions)
6. [UI Components](#ui-components)
   - [TransactionsHistoryClientContent](#transactionshistoryclientcontent)
   - [TransactionItem](#transactionitem)
   - [TransactionDetailsModal](#transactiondetailsmodal)
   - [TransactionStats](#transactionstats)
   - [Utility Components](#utility-components)
7. [Pending Redeem Requests](#pending-redeem-requests)
8. [Complete Flow Diagram](#complete-flow-diagram)
9. [Implementation Checklist](#implementation-checklist)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Transaction History Page                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                    TransactionsHistoryClientContent                     │ │
│  │                                                                        │ │
│  │  ┌──────────────────────┐  ┌──────────────────────────────────────┐   │ │
│  │  │   useTransactions    │  │         UI State Management          │   │ │
│  │  │      (React Hook)    │  │   - Selected Transaction             │   │ │
│  │  │                      │  │   - Filter Selections                │   │ │
│  │  │  - Transaction Data  │  │   - Pagination State                 │   │ │
│  │  │  - Filters           │  │   - Pending Redeem Count             │   │ │
│  │  │  - Pagination        │  └──────────────────────────────────────┘   │ │
│  │  │  - Statistics        │                                              │ │
│  │  └──────────┬───────────┘                                              │ │
│  │             │                                                          │ │
│  └─────────────┼──────────────────────────────────────────────────────────┘ │
│                │                                                            │
│  ┌─────────────┴──────────────────────────────────────────────────────────┐ │
│  │                           API Calls                                    │ │
│  │                                                                        │ │
│  │  ┌─────────────────┐  ┌───────────────────┐  ┌─────────────────────┐  │ │
│  │  │ TransactionsApi │  │TransactionTypesApi│  │   CurrenciesApi     │  │ │
│  │  │                 │  │                   │  │                     │  │ │
│  │  │ - getMyTx()     │  │ - getTypes()      │  │ - findAll()         │  │ │
│  │  │ - filters       │  │ - friendly names  │  │ - display names     │  │ │
│  │  │ - pagination    │  │                   │  │                     │  │ │
│  │  └─────────────────┘  └───────────────────┘  └─────────────────────┘  │ │
│  │                                                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                        UI Components                                   │ │
│  │                                                                        │ │
│  │  ┌──────────────┐  ┌───────────────────┐  ┌────────────────────────┐  │ │
│  │  │TransactionItem│  │TransactionDetails │  │  TransactionStats    │  │ │
│  │  │              │  │    Modal          │  │                       │  │ │
│  │  │ - Amount     │  │ - Full details    │  │ - Largest Win         │  │ │
│  │  │ - Type       │  │ - Copy IDs        │  │ - Game Wins           │  │ │
│  │  │ - Status     │  │ - Cancel Redeem   │  │ - Special Rewards     │  │ │
│  │  └──────────────┘  └───────────────────┘  └────────────────────────┘  │ │
│  │                                                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## API Layer

### TransactionsApi

The `TransactionsApi` provides methods for fetching and managing transactions.

**File:** `CoreBridge/src/api/TransactionsApi.ts`

#### Key Methods

```typescript
import { APIClient } from "./APIClient";

export class TransactionsApi {
  private static basePath = "transactions";

  /**
   * Get transactions for the current authenticated user
   * This is the primary method for fetching user transaction history
   */
  public static async getMyTransactions(
    filters?: TransactionFilterDto
  ): Promise<PaginatedTransactionResponseDto> {
    return APIClient.request<PaginatedTransactionResponseDto>(
      `${this.basePath}/me`,
      {
        method: "GET",
        query: filters,
      }
    );
  }

  /**
   * Get a single transaction by ID
   */
  public static async getTransaction(id: string): Promise<TransactionResponseDto> {
    return APIClient.request<TransactionResponseDto>(
      `${this.basePath}/${id}`,
      {
        method: "GET",
      }
    );
  }

  /**
   * Get all transaction types (for filter dropdowns)
   */
  public static async getTransactionTypes(): Promise<TransactionTypeResponseDto[]> {
    return APIClient.request<TransactionTypeResponseDto[]>(
      `${this.basePath}/types`,
      {
        method: "GET",
      }
    );
  }

  /**
   * Get transactions for a specific tournament game session
   */
  public static async getTransactionsByTournamentSession(
    sessionId: string
  ): Promise<TransactionResponseDto[]> {
    return APIClient.request<TransactionResponseDto[]>(
      `${this.basePath}/tournament-session/${sessionId}`,
      {
        method: "GET",
      }
    );
  }

  /**
   * Get only tournament transactions (paginated)
   */
  public static async getTournamentTransactions(
    page?: number,
    limit?: number
  ): Promise<PaginatedTransactionResponseDto> {
    return APIClient.request<PaginatedTransactionResponseDto>(
      `${this.basePath}/tournament-only`,
      {
        method: "GET",
        query: { page, limit },
      }
    );
  }

  /**
   * Get only non-tournament transactions (paginated)
   */
  public static async getNonTournamentTransactions(
    page?: number,
    limit?: number
  ): Promise<PaginatedTransactionResponseDto> {
    return APIClient.request<PaginatedTransactionResponseDto>(
      `${this.basePath}/non-tournament-only`,
      {
        method: "GET",
        query: { page, limit },
      }
    );
  }
}
```

### TransactionTypesApi

Provides methods for managing transaction types (purchase, win, bet, etc.).

**File:** `CoreBridge/src/api/TransactionTypesApi.ts`

#### Key Methods

```typescript
export class TransactionTypesApi {
  private static basePath = "transaction-types";

  /**
   * Get all transaction types with optional filtering
   * Used to populate filter dropdowns and map type IDs to friendly names
   */
  public static async getTransactionTypes(
    filters?: TransactionTypeFilterDto
  ): Promise<TransactionTypeResponseDto[]> {
    return APIClient.request<TransactionTypeResponseDto[]>(this.basePath, {
      method: "GET",
      query: filters,
    });
  }

  /**
   * Get a single transaction type by ID
   */
  public static async getTransactionType(
    id: string
  ): Promise<TransactionTypeResponseDto> {
    return APIClient.request<TransactionTypeResponseDto>(
      `${this.basePath}/${id}`,
      {
        method: "GET",
      }
    );
  }
}
```

### CurrenciesApi

Provides methods for fetching currency information.

**File:** `CoreBridge/src/api/CurrenciesApi.ts`

#### Key Methods

```typescript
export class CurrenciesApi {
  private static basePath = "currencies";

  /**
   * Get all currencies with pagination
   * Used to map currency IDs to display names (e.g., "GC" -> "Gold Coins")
   */
  public static async findAll(
    filters: CurrencyFilterDto = {}
  ): Promise<PaginatedCurrencyResponseDto> {
    return APIClient.request<PaginatedCurrencyResponseDto>(this.basePath, {
      method: "GET",
      query: filters,
    });
  }

  /**
   * Get a currency by name (e.g., "GC", "FC")
   */
  public static async findByName(name: string): Promise<CurrencyDetailsResponseDto> {
    return APIClient.request<CurrencyDetailsResponseDto>(
      `${this.basePath}/name/${name}`,
      {
        method: "GET",
      }
    );
  }
}
```

---

## Data Types & DTOs

### Transaction Filter DTO

```typescript
export interface TransactionFilterDto {
  page?: number;           // Page number (1-based)
  limit?: number;          // Items per page
  type?: string;           // Transaction type ID
  currency?: string;       // Currency ID
  status?: string;         // Transaction status
  user_id?: string;        // Filter by user (admin only)
  external_transaction_id?: string;
  startDate?: string;      // ISO date string
  endDate?: string;        // ISO date string
  sortBy?: string;         // Field to sort by
  order?: "asc" | "desc";  // Sort direction
}
```

### Transaction Response DTO

```typescript
export interface TransactionResponseDto {
  id: string;
  type?: string;                    // Transaction type ID
  transactionType?: TransactionTypeResponseDto;
  currency?: string;                // Currency ID
  value?: number;                   // Amount (positive = credit, negative = debit)
  status?: string;                  // pending, completed, failed, cancelled
  user_id?: string;
  created_at?: Date;
  rolledback?: boolean;             // Whether transaction was rolled back
  round?: string;                   // Game round ID
  gameSessionId?: string;           // Game session ID
  tournamentGameSessionId?: string; // Tournament session ID
  tournament?: TournamentResponseDto;
  external_transaction_id?: string | null;
  payment_method?: string;
  userReward?: UserRewardSourceDto; // Reward source information
  private_notes?: string;           // Admin notes
  public_notes?: string;            // Public notes
}
```

### User Reward Source DTO

```typescript
export interface UserRewardSourceDto {
  id: string;
  sourceType: TransactionSourceType;  // MISSION, PROMOTION, DAILY_BONUS, etc.
  sourceEntityId: string;              // ID of the source entity
  sourceName: string;                  // Human-readable source name
}

export const TransactionSourceType = {
  MISSION: 'MISSION',
  PROMOTION: 'PROMOTION',
  DAILY_BONUS: 'DAILY_BONUS',
  VIP_REWARD: 'VIP_REWARD',
  REFERRAL: 'REFERRAL',
  TOURNAMENT: 'TOURNAMENT',
  SPIN_WHEEL: 'SPIN_WHEEL',
  WALLET_TOPUP: 'WALLET_TOPUP'
} as const;
```

### Paginated Response DTO

```typescript
export interface PaginatedTransactionResponseDto {
  data: TransactionResponseDto[];
  total: number;        // Total matching transactions
  page: number;         // Current page
  limit: number;        // Items per page
  totalPages: number;   // Total pages
  hasNext: boolean;     // More pages available
  hasPrevious: boolean; // Previous pages available
}
```

### Transaction Type Response DTO

```typescript
export interface TransactionTypeResponseDto {
  id: string;
  name?: string;          // Internal name (e.g., "bet", "win")
  friendly_name?: string; // Display name (e.g., "Play", "Win")
  created_at?: Date;
}
```

### Currency Response DTO

```typescript
export interface CurrencyDetailsResponseDto {
  id: string;
  name: string;         // Short name (e.g., "GC", "FC")
  display_name: string; // Full name (e.g., "Gold Coins", "Fortune Coins")
  icon: string;         // Icon URL or identifier
  created_at: Date;
}
```

---

## Transaction Types

The system supports various transaction types, defined in `TransactionTypesApi.ts`:

```typescript
export enum TransactionType {
  PURCHASE = 'purchase',               // Coin package purchase
  REDEMPTION = 'redemption',           // SC redemption
  REDEMPTION_REFUND = 'redemption_refund', // Cancelled redemption
  BONUS = 'bonus',                     // Bonus reward
  WIN = 'win',                         // Game win
  BET = 'bet',                         // Game bet/play
  DAILY = 'daily',                     // Daily bonus
  TOURNAMENT_ENTRY_RESERVE = 'tournament_entry_reserve',
  TOURNAMENT_REFUND = 'tournament_refund',
  AMOE = 'amoe',                       // Alternate Method of Entry
  WALLET_TOPUP = 'wallet_topup',       // Wallet top-up
  MANUAL_ADD = 'manual_add',           // Admin manual addition
  MANUAL_SUBTRACT = 'manual_subtract', // Admin manual subtraction
  ROLLBACK = 'rollback'                // Transaction rollback
}

// Types that represent negative values (debits)
export const TRANSACTION_TYPE_NEGATIVE_VALUES = [
  TransactionType.REDEMPTION,
  TransactionType.BET,
  TransactionType.TOURNAMENT_ENTRY_RESERVE,
  TransactionType.MANUAL_SUBTRACT,
  TransactionType.ROLLBACK,
];
```

---

## React Hook: useTransactions

The `useTransactions` hook encapsulates all transaction-related logic.

**File:** `hooks/use-transactions.tsx`

### Interface

```typescript
export interface UseTransactionsReturn {
  // Data states
  typeNameMap: Record<string, string>;        // Type ID -> display name
  currencyNameMap: Record<string, string>;    // Currency ID -> display name
  currencyDataMap: Record<string, { name: string; displayName: string }>;
  transactions: TransactionResponseDto[];

  // UI states
  loading: boolean;
  error: string | null;
  filtersLoading: boolean;

  // Pagination states
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
  totalTransactions: number;

  // Filter states
  filters: TransactionFilters;
  setFilters: (filters: TransactionFilters) => void;
  clearFilters: () => void;

  // Helper functions
  getTypeName: (typeId: string | undefined) => string;
  getTransactionDisplayName: (transaction: TransactionResponseDto) => string;
  getCurrencyName: (currencyId: string | undefined) => string;
  getCurrencyData: (currencyId: string | undefined) => { name: string; displayName: string };
  loadMore: () => void;
  refetch: () => void;

  // Derived values
  defaultCurrency: string;
  stats: TransactionStats;
}

export interface TransactionFilters {
  type?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  currency?: string;
}
```

### Implementation Highlights

```typescript
export function useTransactions(): UseTransactionsReturn {
  const { user } = useHybridAuth();
  const t = useTranslations('TransactionsHistory');

  // State management
  const [typeNameMap, setTypeNameMap] = useState<Record<string, string>>({});
  const [currencyNameMap, setCurrencyNameMap] = useState<Record<string, string>>({});
  const [transactions, setTransactions] = useState<TransactionResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFiltersState] = useState<TransactionFilters>({});

  // Calculate statistics from transactions
  const stats = useMemo(() =>
    calculateTransactionStats(transactions, typeNameMap),
    [transactions, typeNameMap]
  );

  // Get display name with reward source
  const getTransactionDisplayName = useCallback((transaction: TransactionResponseDto): string => {
    const baseName = getTypeName(transaction.type);
    
    // Include reward source name if available
    if (transaction.userReward?.sourceName) {
      return `${baseName} - ${transaction.userReward.sourceName}`;
    }
    
    return baseName;
  }, [getTypeName]);

  // Fetch transactions with pagination
  const fetchTransactions = useCallback(async (
    page: number,
    currentFilters: TransactionFilters,
    append: boolean = false
  ) => {
    const apiFilters: TransactionFilterDto = {
      page,
      limit: 20,
      sortBy: 'created_at',
      order: 'desc',
      ...currentFilters
    };

    const response = await TransactionsApi.getMyTransactions(apiFilters);
    
    // Filter out zero-value transactions
    const filteredData = response.data.filter(tx => (tx.value || 0) !== 0);

    if (append) {
      setTransactions(prev => [...prev, ...filteredData]);
    } else {
      setTransactions(filteredData);
    }

    setHasMore(response.hasNext);
    setCurrentPage(page);
  }, []);

  // Load more for infinite scroll
  const loadMore = useCallback(() => {
    if (hasMore && !filtersLoading) {
      fetchTransactions(currentPage + 1, filters, true);
    }
  }, [hasMore, currentPage, filters, filtersLoading, fetchTransactions]);

  return {
    typeNameMap,
    currencyNameMap,
    transactions,
    loading,
    hasMore,
    filters,
    setFilters,
    loadMore,
    stats,
    getTransactionDisplayName,
    // ... other values
  };
}
```

### Statistics Calculation

```typescript
const calculateTransactionStats = (
  transactions: TransactionResponseDto[],
  transactionTypes: Record<string, string>
) => {
  const stats = {
    largestWin: 0,
    largestWinCurrency: 'unknown',
    gameWins: 0,
    specialRewards: 0,
    creditsByCurrency: {} as Record<string, number>
  };

  transactions.forEach(transaction => {
    const value = transaction.value || 0;
    const currency = transaction.currency || 'unknown';
    const typeId = transaction.type || '';
    const typeName = transactionTypes[typeId] || 'unknown';
    const typeLower = typeName.toLowerCase();

    // Skip deposit and withdrawal for statistics
    if (typeLower.includes('deposit') || typeLower.includes('withdraw')) {
      return;
    }

    // Process credits (positive values)
    if (value > 0) {
      if (value > stats.largestWin) {
        stats.largestWin = value;
        stats.largestWinCurrency = currency;
      }

      stats.creditsByCurrency[currency] = 
        (stats.creditsByCurrency[currency] || 0) + value;

      // Categorize by type
      if (typeLower.includes('game') || typeLower.includes('win')) {
        stats.gameWins++;
      } else {
        stats.specialRewards++;
      }
    }
  });

  return stats;
};
```

---

## UI Components

### TransactionsHistoryClientContent

Main page component that orchestrates the entire transaction history view.

**File:** `app/(protected)/transactions-history/TransactionsHistoryClientContent.tsx`

#### Key Features

1. **Filter Panel**: Type, Status, Currency, Date Range
2. **Statistics Section**: Largest Win, Game Wins, Special Rewards
3. **Transaction List**: Paginated list with infinite scroll
4. **Pending Redemptions**: Shows pending debit card redemptions
5. **Details Modal**: Full transaction details with copy functionality

```typescript
export default function TransactionsHistoryClientContent() {
  const t = useTranslations('TransactionsHistory');

  // Hook for all transaction logic
  const {
    typeNameMap,
    currencyNameMap,
    transactions,
    loading,
    error,
    hasMore,
    getTransactionDisplayName,
    getCurrencyData,
    loadMore,
    refetch,
    defaultCurrency,
    filtersLoading,
    totalTransactions,
    filters,
    setFilters,
    clearFilters,
    stats
  } = useTransactions();

  // Modal state
  const [selectedTransaction, setSelectedTransaction] = 
    useState<TransactionResponseDto | null>(null);

  // Local filter state for UI
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('all');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  // Apply filters with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const newFilters = {
        type: selectedType === 'all' ? undefined : selectedType,
        status: selectedStatus === 'all' ? undefined : selectedStatus,
        currency: selectedCurrency === 'all' ? undefined : selectedCurrency,
        startDate: fromDate || undefined,
        endDate: toDate || undefined
      };
      setFilters(newFilters);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [selectedType, selectedStatus, selectedCurrency, fromDate, toDate]);

  return (
    <section>
      {/* Pending Redemptions (if any) */}
      <PendingRedeemRequests variant="panel" />

      {/* Filter Panel */}
      <FilterPanel
        typeOptions={typeOptions}
        currencyOptions={currencyOptions}
        statusOptions={statusOptions}
        // ... filter state props
      />

      {/* Statistics */}
      {transactions.length > 0 && (
        <TransactionStats 
          stats={stats}
          defaultCurrency={defaultCurrency}
          getCurrencyData={getCurrencyData}
        />
      )}

      {/* Transaction List */}
      <div className="grid gap-4">
        {transactions.map(transaction => (
          <TransactionItem
            key={transaction.id}
            transaction={transaction}
            typeName={getTransactionDisplayName(transaction)}
            currencyData={getCurrencyData(transaction.currency)}
            onViewDetails={() => setSelectedTransaction(transaction)}
          />
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <Button onClick={loadMore}>{t('loadMore')}</Button>
      )}

      {/* Details Modal */}
      {selectedTransaction && (
        <TransactionDetailsModal
          transaction={selectedTransaction}
          isOpen={!!selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onRedemptionCancelled={refetch}
        />
      )}
    </section>
  );
}
```

### TransactionItem

Individual transaction row component.

**File:** `components/ui/transactions/transaction-item.tsx`

```typescript
interface TransactionItemProps {
  transaction: TransactionResponseDto;
  typeName: string;
  currencyData: { name: string; displayName: string };
  onViewDetails: () => void;
}

export function TransactionItem({
  transaction,
  typeName,
  currencyData,
  onViewDetails
}: TransactionItemProps) {
  const isCredit = (transaction.value || 0) > 0;
  const isGame = typeName.toLowerCase().includes('game');

  return (
    <div 
      className={`panel ${isCredit ? 'credit-style' : 'debit-style'}`}
      onClick={onViewDetails}
    >
      {/* Icon */}
      <div className={`icon ${isCredit ? 'bg-green-500/20' : 'bg-orange-500/20'}`}>
        {isCredit ? (
          !isGame ? <Gift /> : <ArrowUp />
        ) : (
          <ArrowDown />
        )}
      </div>

      {/* Details */}
      <div>
        <h3>{typeName}</h3>
        {transaction.status && <StatusNugget status={transaction.status} />}
        <p>{formatDate(transaction.created_at)}</p>
        <p>ID: {transaction.id?.slice(0, 8)}...{transaction.id?.slice(-6)}</p>
      </div>

      {/* Amount */}
      <div className={isCredit ? 'text-green-400' : 'text-orange-400'}>
        <CurrencyIcon currency={currencyData.name} />
        <span>
          {isCredit ? '+' : '-'}{Math.abs(transaction.value || 0).toLocaleString()}
        </span>
      </div>
    </div>
  );
}
```

### TransactionDetailsModal

Full-screen modal showing complete transaction details.

**File:** `components/ui/transactions/transaction-details-modal.tsx`

#### Key Features

1. **Amount Display**: Large, prominent display with credit/debit styling
2. **Transaction Details**: Date, status, IDs, round info
3. **Tournament Info**: If applicable, shows tournament details
4. **User Reward Info**: Source type, entity, name
5. **Cancel Redemption**: For pending redemptions, allows cancellation
6. **Copy to Clipboard**: All IDs can be copied

```typescript
interface TransactionDetailsModalProps {
  transaction: TransactionResponseDto;
  isOpen: boolean;
  onClose: () => void;
  typeName: string;
  currencyData: { name: string; displayName: string };
  onRedemptionCancelled?: () => void;
}

export function TransactionDetailsModal({
  transaction,
  isOpen,
  onClose,
  typeName,
  currencyData,
  onRedemptionCancelled
}: TransactionDetailsModalProps) {
  const [isCancelling, setIsCancelling] = useState(false);

  // Check if this is a cancellable redemption
  const isRedemption = 
    (transaction as any).externalProvider === 'redeems' ||
    typeName.toLowerCase().includes('redemption');
  const isPending = transaction.status?.toLowerCase() === 'pending';
  const redeemId = (transaction as any).externalTransactionId || 
                   transaction.external_transaction_id;
  const canCancel = isRedemption && isPending && redeemId;

  const handleCancelRedemption = async () => {
    if (!redeemId) return;

    setIsCancelling(true);
    try {
      const result = await RedeemsApi.cancelRedeemRequest(redeemId);
      if (result.success) {
        toast.success(result.message);
        onRedemptionCancelled?.();
        onClose();
      }
    } catch (error) {
      toast.error('Failed to cancel redemption');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        {/* Amount Section */}
        <div className="amount-display">
          <CurrencyIcon currency={currencyData.name} />
          <span>{Math.abs(transaction.value || 0)} {currencyData.displayName}</span>
        </div>

        {/* Details Section */}
        <div className="details">
          <DetailRow label="Date" value={formatDate(transaction.created_at)} />
          <DetailRow label="Status" value={transaction.status} />
          <DetailRowWithCopy label="Transaction ID" value={transaction.id} />
          
          {transaction.rolledback && (
            <DetailRow label="Rolledback" value="Yes" />
          )}
          
          {transaction.round && (
            <DetailRowWithCopy label="Round" value={transaction.round} />
          )}
          
          {transaction.gameSessionId && (
            <DetailRowWithCopy label="Game Session" value={transaction.gameSessionId} />
          )}

          {transaction.tournament && (
            <TournamentInfo tournament={transaction.tournament} />
          )}

          {transaction.userReward && (
            <RewardInfo reward={transaction.userReward} />
          )}
        </div>

        {/* Cancel Button (for pending redemptions) */}
        {canCancel && (
          <Button variant="destructive" onClick={handleCancelRedemption}>
            Cancel Redemption
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
```

### TransactionStats

Statistics summary component showing key metrics.

**File:** `components/ui/transactions/transaction-stats.tsx`

```typescript
interface TransactionStatsProps {
  stats: {
    largestWin: number;
    largestWinCurrency: string;
    gameWins: number;
    specialRewards: number;
    creditsByCurrency: Record<string, number>;
  };
  defaultCurrency: string;
  getCurrencyData: (currencyId: string | undefined) => { 
    name: string; 
    displayName: string 
  };
}

export function TransactionStats({ stats, defaultCurrency, getCurrencyData }: TransactionStatsProps) {
  const t = useTranslations('TransactionsHistory');
  const largestWinCurrencyData = getCurrencyData(stats.largestWinCurrency);

  return (
    <div className="grid grid-cols-3 gap-4">
      {/* Largest Win */}
      <StatCard
        icon={<Trophy />}
        label={t('largestWin')}
        value={`${stats.largestWin.toLocaleString()} ${largestWinCurrencyData.displayName}`}
        color="green"
      />

      {/* Game Wins */}
      <StatCard
        icon={<TrendingUp />}
        label={t('gameWins')}
        value={stats.gameWins.toString()}
        color="blue"
      />

      {/* Special Rewards */}
      <StatCard
        icon={<Medal />}
        label={t('specialRewards')}
        value={stats.specialRewards.toString()}
        color="yellow"
      />
    </div>
  );
}
```

### Utility Components

**File:** `components/ui/transactions/transaction-utils.tsx`

```typescript
// Date formatting
export const formatDate = (dateString: string | Date) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Currency icon component
export const CurrencyIcon = ({ currency }: { currency: string }) => {
  if (currency.toLowerCase().includes('gc')) {
    return <GoldCoin />;
  } else if (currency.toLowerCase().includes('fc')) {
    return <SilverCoin />;
  }
  return <Coins className="w-5 h-5" />;
};

// Status styling and component
type StatusType = 'pending' | 'cancelled' | 'failed' | 'completed' | 'success';

const getStatusStyle = (status: string) => {
  const normalizedStatus = status.toLowerCase() as StatusType;
  
  switch (normalizedStatus) {
    case 'pending':
      return { bg: '#F4D688', text: '#6A3D16' };
    case 'cancelled':
    case 'failed':
      return { bg: '#E27169', text: '#FFFFFF' };
    case 'completed':
    case 'success':
      return { bg: '#6FBA7F', text: '#FFFFFF' };
    default:
      return { bg: '#6B7280', text: '#FFFFFF' };
  }
};

export const StatusNugget = ({ status, size = 'sm' }: { status: string; size?: 'sm' | 'md' }) => {
  const style = getStatusStyle(status);
  
  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full uppercase`}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      {status}
    </span>
  );
};
```

---

## Pending Redeem Requests

The transaction history page also displays pending redemption requests.

**File:** `components/redeem/PendingRedeemRequests.tsx`

### Key Features

1. **Automatic Fetch**: Fetches pending DEBIT_CARD redemptions on mount
2. **Cancel Functionality**: Users can cancel pending redemptions
3. **Confirmation Modal**: Requires confirmation before cancelling
4. **Two Variants**: `card` (for notifications) and `panel` (for transactions page)

```typescript
export function PendingRedeemRequests({
  variant = 'card',
  onRequestsLoaded,
  refreshKey = 0
}: PendingRedeemRequestsProps) {
  const [pendingRedeemRequests, setPendingRedeemRequests] = 
    useState<RedeemRequestDetailDto[]>([]);

  const fetchPendingRedeemRequests = useCallback(async () => {
    const requests = await RedeemsApi.getMyRedeemRequests();
    // Filter only PENDING requests with DEBIT_CARD type
    const pending = requests.filter(
      r => r.status === 'PENDING' && r.redeemType === 'DEBIT_CARD'
    );
    setPendingRedeemRequests(pending);
    onRequestsLoaded?.(pending.length);
  }, [onRequestsLoaded]);

  const handleConfirmCancel = async () => {
    const result = await RedeemsApi.cancelRedeemRequest(requestId);
    if (result.success) {
      toast.success(result.message);
      setPendingRedeemRequests(prev => 
        prev.filter(r => r.id !== requestId)
      );
    }
  };

  // Render based on variant
  return variant === 'card' ? <CardVariant /> : <PanelVariant />;
}

// Hook to check pending count
export function usePendingRedeemRequestsCount() {
  const [count, setCount] = useState(0);
  
  const fetchCount = useCallback(async () => {
    const requests = await RedeemsApi.getMyRedeemRequests();
    const pending = requests.filter(
      r => r.status === 'PENDING' && r.redeemType === 'DEBIT_CARD'
    );
    setCount(pending.length);
  }, []);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  return { count, refresh: fetchCount };
}
```

---

## Complete Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          Transaction History Flow                             │
└──────────────────────────────────────────────────────────────────────────────┘

[User Opens Transaction History Page]
                │
                ▼
┌──────────────────────────────────────┐
│  useTransactions Hook Initializes    │
│                                      │
│  1. Check user authentication        │
│  2. Fetch transaction types          │
│  3. Fetch currencies                 │
│  4. Fetch initial transactions       │
└──────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│   Build Type & Currency Maps         │
│                                      │
│   typeNameMap: { id: "Win" }         │
│   currencyNameMap: { id: "GC" }      │
└──────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│   TransactionsApi.getMyTransactions  │
│                                      │
│   Filters: page, limit, sortBy,      │
│           type, currency, status,    │
│           startDate, endDate         │
└──────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│   Process Response                   │
│                                      │
│   1. Filter zero-value transactions  │
│   2. Calculate statistics            │
│   3. Update pagination state         │
│   4. Set transactions in state       │
└──────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│   Render UI Components               │
│                                      │
│   ┌─────────────────────────────┐   │
│   │  PendingRedeemRequests      │   │
│   └─────────────────────────────┘   │
│   ┌─────────────────────────────┐   │
│   │  Filter Panel               │   │
│   │  (Type, Status, Currency,   │   │
│   │   Date Range)               │   │
│   └─────────────────────────────┘   │
│   ┌─────────────────────────────┐   │
│   │  TransactionStats           │   │
│   │  (Largest Win, Game Wins,   │   │
│   │   Special Rewards)          │   │
│   └─────────────────────────────┘   │
│   ┌─────────────────────────────┐   │
│   │  Transaction List           │   │
│   │  (TransactionItem x N)      │   │
│   └─────────────────────────────┘   │
│   ┌─────────────────────────────┐   │
│   │  Load More Button           │   │
│   └─────────────────────────────┘   │
└──────────────────────────────────────┘
                │
    ┌───────────┴───────────┐
    ▼                       ▼
[User Changes Filters]  [User Clicks Transaction]
    │                       │
    ▼                       ▼
┌─────────────────┐   ┌────────────────────────────┐
│ Debounce 500ms  │   │ TransactionDetailsModal    │
│                 │   │                            │
│ setFilters()    │   │ - Full transaction info    │
│ Reset to page 1 │   │ - Copy IDs                 │
│ Refetch         │   │ - Tournament info          │
└─────────────────┘   │ - Reward source            │
                      │ - Cancel redemption option │
                      └────────────────────────────┘
                                  │
                                  ▼
                      [If Pending Redemption]
                                  │
                                  ▼
                      ┌────────────────────────────┐
                      │ RedeemsApi.cancelRequest() │
                      │                            │
                      │ On success:                │
                      │ - Show toast               │
                      │ - Refetch transactions     │
                      │ - Close modal              │
                      └────────────────────────────┘
```

---

## Implementation Checklist

### API Layer Setup

- [ ] Import `TransactionsApi` from CoreBridge
- [ ] Import `TransactionTypesApi` from CoreBridge
- [ ] Import `CurrenciesApi` from CoreBridge
- [ ] Import `RedeemsApi` from CoreBridge (for cancelling redemptions)
- [ ] Configure `APIClient` with authentication

### State Management

- [ ] Implement `useTransactions` hook or equivalent
- [ ] Handle transaction type mapping (ID → display name)
- [ ] Handle currency mapping (ID → display name)
- [ ] Implement pagination state (page, hasMore, total)
- [ ] Implement filter state with debouncing
- [ ] Calculate transaction statistics

### UI Components

- [ ] Create main page component with filter panel
- [ ] Create `TransactionItem` component
  - [ ] Credit/debit styling
  - [ ] Status badges
  - [ ] Amount formatting with currency icons
- [ ] Create `TransactionDetailsModal` component
  - [ ] Full transaction details
  - [ ] Copy-to-clipboard functionality
  - [ ] Cancel redemption for pending redemptions
- [ ] Create `TransactionStats` component
- [ ] Create utility components (StatusNugget, CurrencyIcon, formatDate)

### Features

- [ ] Implement infinite scroll / load more
- [ ] Implement filter panel with:
  - [ ] Transaction type dropdown
  - [ ] Status dropdown
  - [ ] Currency dropdown
  - [ ] Date range pickers
- [ ] Filter out zero-value transactions
- [ ] Show pending redemption requests section
- [ ] Enable cancellation of pending redemptions
- [ ] Animated list transitions (optional)

### Localization

- [ ] Create translation keys for TransactionsHistory namespace
- [ ] Create translation keys for PendingRedeemRequests namespace
- [ ] Handle date formatting based on locale

### Error Handling

- [ ] Handle API errors gracefully
- [ ] Show loading states
- [ ] Show empty states
- [ ] Handle authentication errors

---

## Translation Keys

Example translation keys needed:

```json
{
  "TransactionsHistory": {
    "title": "Transaction History",
    "description": "View all your transactions",
    "filtersTitle": "Filters",
    "clearFilters": "Clear filters",
    "type": "Type",
    "status": "Status",
    "currency": "Currency",
    "from": "From",
    "to": "To",
    "allTypes": "All types",
    "allStatuses": "All statuses",
    "allCurrencies": "All currencies",
    "applyingFilters": "Applying filters...",
    "showingTransactions": "Showing {current} of {total} transactions",
    "noTransactions": "No transactions found",
    "noTransactionsFiltered": "No transactions match the current filters",
    "loadMore": "Load More",
    "largestWin": "Largest Win",
    "gameWins": "Game Wins",
    "specialRewards": "Special Rewards",
    "amount": "Amount",
    "date": "Date",
    "transactionId": "Transaction ID",
    "close": "Close",
    "pending": "Pending",
    "completed": "Completed",
    "failed": "Failed",
    "cancelled": "Cancelled",
    "copiedToClipboard": "copied to clipboard",
    "cancelRedemption": "Cancel Redemption"
  },
  "PendingRedeemRequests": {
    "pending": "Pending",
    "redemption": "redemption",
    "debitCard": "Debit Card",
    "giftCard": "Gift Card",
    "prepaidCard": "Prepaid Card",
    "expires": "Expires",
    "created": "Created",
    "cancelRedemption": "Cancel",
    "confirmCancelTitle": "Cancel Redemption?",
    "confirmCancelMessage": "Are you sure you want to cancel this redemption request?",
    "keepRedemption": "Keep Redemption",
    "confirmCancel": "Yes, Cancel",
    "cancelSuccess": "Redemption cancelled successfully",
    "cancelFailed": "Failed to cancel redemption"
  }
}
```

---

This documentation provides a complete guide for implementing the Transaction History feature in an external frontend application. The modular architecture allows for easy customization while maintaining the core functionality.
