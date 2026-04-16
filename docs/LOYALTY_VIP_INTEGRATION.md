# Loyalty / VIP System Integration Guide

This document provides a comprehensive guide for integrating the VIP/Loyalty system into an external frontend application. The system manages user progression through VIP levels, sublevel tracking, exclusive games, perks, and rewards.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Key Concepts](#key-concepts)
3. [API Layer](#api-layer)
   - [VipLevelsApi](#viplevelsapi)
   - [VipSublevelsApi](#vipsublevelsapi)
   - [VipGamesApi](#vipgamesapi)
   - [VipPerksApi](#vipperksapi)
   - [UserVipApi](#uservipapi)
4. [Data Types & DTOs](#data-types--dtos)
5. [State Management (Redux)](#state-management-redux)
6. [React Hooks](#react-hooks)
   - [useHybridAuth](#usehybridauth)
   - [useVipPublicData](#usevippublicdata)
7. [UI Components](#ui-components)
   - [LoyaltyClientContent](#loyaltyclientcontent)
   - [VipRanksGrid](#vipranksGrid)
   - [VipBenefitsSection](#vipbenefitssection)
   - [VipProgressionSection](#vipprogressionsection)
8. [Public vs Authenticated Views](#public-vs-authenticated-views)
9. [Complete Flow Diagram](#complete-flow-diagram)
10. [Implementation Checklist](#implementation-checklist)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          VIP/Loyalty System                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                        Data Sources                                    │ │
│  │                                                                        │ │
│  │  ┌─────────────────────┐  ┌─────────────────────────────────────────┐ │ │
│  │  │  Public VIP Data    │  │       Authenticated User Data           │ │ │
│  │  │  (No auth needed)   │  │       (Requires login)                  │ │ │
│  │  │                     │  │                                         │ │ │
│  │  │  • VIP Levels       │  │  • User's current points                │ │ │
│  │  │  • All Sublevels    │  │  • User's VIP sublevel                  │ │ │
│  │  │  • Perks structure  │  │  • User's progress                      │ │ │
│  │  │  • Level images     │  │  • Exclusive VIP games                  │ │ │
│  │  └─────────────────────┘  │  • Game rewards                         │ │ │
│  │                           └─────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                        Redux State (vipSlice)                          │ │
│  │                                                                        │ │
│  │  • vipLevels[]           - All VIP levels                             │ │
│  │  • allVipSublevels[]     - All sublevels                              │ │
│  │  • vipSublevels[]        - User's sublevel progress                   │ │
│  │  • vipGames[]            - User's exclusive games                     │ │
│  │  • gameRewards[]         - User's game rewards                        │ │
│  │  • isLoading, isFirstLoad, error                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│         ┌──────────────────────────┼──────────────────────────┐             │
│         ▼                          ▼                          ▼             │
│  ┌─────────────────┐  ┌─────────────────────┐  ┌─────────────────────────┐ │
│  │ useVipPublicData│  │   useHybridAuth     │  │   AuthProviderWrapper   │ │
│  │                 │  │                     │  │                         │ │
│  │ For public pages│  │ Full VIP data       │  │ Fetches & syncs         │ │
│  │ (no auth)       │  │ with computed props │  │ VIP data to Redux       │ │
│  └─────────────────┘  └─────────────────────┘  └─────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Key Concepts

### VIP Hierarchy

The VIP system has a hierarchical structure:

```
VIP Levels (e.g., "Star Seeker", "Galaxy Explorer", "Cosmic Commander")
    │
    └── VIP Sublevels (e.g., "Star Seeker I", "Star Seeker II", "Star Seeker III")
            │
            └── Each sublevel has:
                    • Required Points
                    • Image/Badge
                    • Progress tracking
```

### Space Gems (Points System)

- **Space Gems** are the points currency for VIP progression
- Users earn Space Gems through gameplay, purchases, and special activities
- Points have a **90-day rolling window** - inactive points expire
- Points determine the user's current sublevel and progress

### VIP Perks

Each VIP level has associated perks:
- Boolean perks (true/false): e.g., "VIP Support", "Birthday Bonus"
- Value perks: e.g., "Extra 5% SC", "Weekly Drop: 1000 GC"

### VIP Games

Exclusive games unlocked at specific VIP levels.

---

## API Layer

### VipLevelsApi

Provides methods for fetching VIP level information.

**File:** `CoreBridge/src/api/VipLevelsApi.ts`

#### Key Methods

```typescript
export class VipLevelsApi {

  /**
   * Get all VIP levels (public, no auth required)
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
   * Get a single VIP level by ID
   */
  public static async findOne(id: string): Promise<VipLevelResponseDto> {
    return APIClient.request<VipLevelResponseDto>(`/vip-levels/${id}`, {
      method: "GET",
    });
  }

  /**
   * V2: Get all VIP levels with perks and sublevels
   * Returns complete level data including nested perks and sublevels
   */
  public static async getAllVipLevelsV2(): Promise<VipLevelWithPerksAndSublevelsDto[]> {
    return APIClient.request<VipLevelWithPerksAndSublevelsDto[]>(
      "/vip-levels/v2/vip",
      { method: "GET" }
    );
  }

  /**
   * V2: Get current user's VIP status
   * Returns user's current level, sublevel, and points
   */
  public static async getUserVipStatusV2(): Promise<UserVipStatusDto> {
    return APIClient.request<UserVipStatusDto>("/vip-levels/v2/vip/me", {
      method: "GET",
    });
  }
}
```

### VipSublevelsApi

Manages VIP sublevels within each level.

**File:** `CoreBridge/src/api/VipSublevelsApi.ts`

#### Key Methods

```typescript
export class VipSublevelsApi {
  private static basePath = "vip-sublevels";

  /**
   * Get all VIP sublevels (public access, no auth required)
   * Used to display VIP structure on marketing pages
   */
  public static async getVipSublevelsPublic(): Promise<VipSublevelResponseDto[]> {
    return APIClient.request<VipSublevelResponseDto[]>(
      `${this.basePath}/public`,
      { method: "GET" }
    );
  }

  /**
   * Get all VIP sublevels with filtering and pagination
   */
  public static async getVipSublevels(
    filters?: VipSublevelFilterDto
  ): Promise<PaginatedVipSublevelResponseDto> {
    return APIClient.request<PaginatedVipSublevelResponseDto>(
      this.basePath,
      { method: "GET", query: filters }
    );
  }

  /**
   * Get current user's VIP sublevel progress
   * Returns user's sublevels with progress, achievement status, and current sublevel
   */
  public static async getMyVipSublevel(): Promise<UserVipSublevelResponseDto[]> {
    return APIClient.request<UserVipSublevelResponseDto[]>(
      `${this.basePath}/me`,
      { method: "GET" }
    );
  }
}
```

### VipGamesApi

Manages exclusive games available at VIP levels.

**File:** `CoreBridge/src/api/VipGamesApi.ts`

#### Key Methods

```typescript
export class VipGamesApi {
  private static basePath = "vip-games";

  /**
   * Get all VIP games with filtering and pagination
   */
  public static async getVipGames(
    filters?: VipGameFilterDto
  ): Promise<PaginatedVipGameResponseDto> {
    return APIClient.request<PaginatedVipGameResponseDto>(this.basePath, {
      method: "GET",
      query: filters,
    });
  }

  /**
   * Get VIP games for the current user
   * Returns games available based on user's VIP level
   */
  public static async getMyVipGames(): Promise<VipGameResponseDto[]> {
    return APIClient.request<VipGameResponseDto[]>(`${this.basePath}/me`, {
      method: "GET",
    });
  }
}
```

### VipPerksApi

Manages perk definitions and values.

**File:** `CoreBridge/src/api/VipPerksApi.ts`

```typescript
export class VipPerksApi {
  private static basePath = 'vip-perks';

  /**
   * Get all VIP perks with optional filtering and pagination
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

### UserVipApi

Manages user-specific VIP data.

**File:** `CoreBridge/src/api/UserVipApi.ts`

```typescript
export class UserVipApi {

  /**
   * Get current user's VIP record
   */
  public static async getMyVip(): Promise<UserVipResponseDto | null> {
    return APIClient.request<UserVipResponseDto | null>("/user-vip/me", {
      method: "GET",
    });
  }

  /**
   * Update current user's VIP record
   */
  public static async updateMyVip(
    data: UpdateUserVipDto
  ): Promise<UserVipResponseDto> {
    return APIClient.request<UserVipResponseDto>("/user-vip/me", {
      method: "PATCH",
      body: data,
    });
  }

  /**
   * Get VIP record by user ID
   */
  public static async findByUser(
    userId: string
  ): Promise<UserVipResponseDto | null> {
    return APIClient.request<UserVipResponseDto | null>(
      `/user-vip/user/${userId}`,
      { method: "GET" }
    );
  }
}
```

---

## Data Types & DTOs

### VIP Level Response DTO

```typescript
export interface VipLevelResponseDto {
  id: string;
  name: string | null;              // Level name (e.g., "Star Seeker")
  displayTitle?: string;            // Display title for UI
  displaySubtitle?: string;         // Display subtitle for UI
  pointsNeeded: number;             // Points required to reach this level
  weeklyDropCurrency1: number | null;  // Weekly SC drop amount
  weeklyDropCurrency2: number | null;  // Weekly GC drop amount
  achievementDropCurrency1: number | null;
  achievementDropCurrency2: number | null;
  extraPercentageCurrency1: number | null;  // Extra % SC bonus
  extraPercentageCurrency2: number | null;  // Extra % GC bonus
  vipSupport: boolean;              // Has VIP support access
  birthdayBonus: boolean;           // Gets birthday bonus
  premiumGifts: boolean;            // Gets premium gifts
  image: string | null;             // Level badge image URL
  vipPointsFcValue: number | null;  // FC value per VIP point
  hidden: boolean;                  // Whether level is hidden
  perkValues: VipPerkValueResponseDto[];  // Level-specific perk values
}
```

### VIP Level with Perks and Sublevels DTO

```typescript
export interface VipLevelWithPerksAndSublevelsDto {
  id: string;
  name: string | null;
  displayTitle?: string;
  displaySubtitle?: string;
  pointsNeeded: number;
  weeklyDropCurrency1: number | null;
  weeklyDropCurrency2: number | null;
  achievementDropCurrency1: number | null;
  achievementDropCurrency2: number | null;
  extraPercentageCurrency1: number | null;
  extraPercentageCurrency2: number | null;
  vipSupport: boolean;
  birthdayBonus: boolean;
  premiumGifts: boolean;
  image: string | null;
  perks: VipPerkValueResponseDto[];        // All perk values for this level
  sublevels: VipSublevelResponseDto[];     // All sublevels within this level
}
```

### VIP Sublevel Response DTO

```typescript
export interface VipSublevelResponseDto {
  id: string;
  vip: string;                // Parent VIP level ID
  name: string;               // Sublevel name (e.g., "Star Seeker I")
  requiredPoints: string;     // Points required to reach this sublevel
  image: string;              // Sublevel badge image URL
  createdAt: Date;
  updatedAt: Date;
}
```

### User VIP Sublevel Response DTO (with Progress)

```typescript
export interface UserVipSublevelResponseDto {
  id: string;
  vip: string;
  name: string;
  requiredPoints: string;
  image: string;
  currentPoints: string;      // User's current points
  progress: number;           // Progress percentage (0-1)
  achieved: boolean;          // Whether user has achieved this sublevel
  current: boolean;           // Whether this is user's current sublevel
}
```

### VIP Perk Value Response DTO

```typescript
export interface VipPerkValueResponseDto {
  id: string;
  perkId: string;
  perkTitle: string;          // Display title (e.g., "VIP Support")
  value: string;              // Value ("true", "false", or custom value like "5%")
  visible: boolean;           // Whether to show this perk in UI
  sortIndex: number;          // Display order
}
```

### VIP Game Response DTO

```typescript
export interface VipGameResponseDto {
  id: string;
  vip: string;                // VIP level ID this game is unlocked at
  game: string;               // Game ID
  gameName?: string;          // Game display name
  gameImage?: string;         // Game thumbnail URL
  displayOrder?: number;      // Display order in list
  createdAt: Date;
  game_data?: AdminGameByIdResponseDto;  // Full game data
  is_bookmarked?: boolean;    // Whether user bookmarked this game
}
```

### User VIP Status DTO

```typescript
export interface UserVipStatusDto {
  currentVipLevel: VipLevelResponseDto | null;
  currentVipSublevel: VipSublevelResponseDto | null;
  nextVipSublevel: VipSublevelResponseDto | null;
  currentPoints: number;
}
```

---

## State Management (Redux)

### VIP Slice

**File:** `lib/redux/slices/vipSlice.ts`

```typescript
interface VipState {
  // Public data (available to all users)
  vipLevels: VipLevelResponseDto[];
  allVipSublevels: VipSublevelResponseDto[];

  // User-specific data (only when authenticated)
  vipSublevels: VipSublevel[];
  vipGames: VipGameResponseDto[];
  gameRewards: GameRewardResponseDto[];

  // Loading states
  publicDataLoaded: boolean;
  userDataLoaded: boolean;
  isLoading: boolean;
  isFirstLoad: boolean;       // true only on first load without cache
  error: string | null;

  // Cache timestamp
  lastUpdated: string | null;
}
```

### Redux Actions

```typescript
// Set public VIP data (levels, sublevels)
setPublicVipData: (state, action: PayloadAction<{
  vipLevels: VipLevelResponseDto[];
  allVipSublevels: VipSublevelResponseDto[];
}>) => { /* ... */ }

// Set user-specific VIP data
setUserVipData: (state, action: PayloadAction<{
  vipSublevels: VipSublevel[];
  vipGames: VipGameResponseDto[];
  gameRewards: GameRewardResponseDto[];
}>) => { /* ... */ }

// Clear user-specific data (on logout)
clearUserVipData: (state) => { /* ... */ }

// Reset all VIP data
resetVipData: (state) => { /* ... */ }
```

### Redux Selectors

```typescript
export const selectVipLevels = (state) => state.vip.vipLevels;
export const selectAllVipSublevels = (state) => state.vip.allVipSublevels;
export const selectVipSublevels = (state) => state.vip.vipSublevels;
export const selectVipGames = (state) => state.vip.vipGames;
export const selectGameRewards = (state) => state.vip.gameRewards;
export const selectVipLoading = (state) => state.vip.isLoading;
export const selectVipShouldShowLoading = (state) => 
  state.vip.isLoading && state.vip.isFirstLoad;
```

---

## React Hooks

### useHybridAuth

Main hook for authenticated users that provides complete VIP data.

**File:** `hooks/use-hybrid-auth.tsx`

#### Return Type

```typescript
export interface UseHybridAuthReturn {
  // Auth
  user: HybridUser;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => Promise<void>;
  
  // VIP Data
  vipLevels: VipLevelResponseDto[];
  vipStatuses: VipLevelResponseDto[];       // Alias for vipLevels
  allVipSublevels: VipSublevelResponseDto[];
  vipSublevels: VipSublevel[];              // User's sublevel progress
  vipGames: VipGameResponseDto[];
  gameRewards: GameRewardResponseDto[];
  vipLoading: boolean;
  vipFirstLoading: boolean;                  // Only true on first load
  vipError: string | null;

  // VIP Computed Values
  currentUserPoints: number;
  currentVipLevel: string;
  currentSublevel: VipSublevel | undefined;
  currentSublevelName: string;
  nextSublevel: VipSublevel | undefined;
  pointsToNextLevel: number;
  currentRankIndex: number;
  currentLevelImage: string;
  currentLevelData: VipLevelResponseDto | undefined;
}
```

#### Usage Example

```typescript
const {
  user,
  vipSublevels,
  vipGames,
  currentUserPoints,
  currentSublevelName,
  nextSublevel,
  pointsToNextLevel,
  vipFirstLoading,
  currentLevelData,
  currentLevelImage,
  currentRankIndex,
  vipStatuses,
  allVipSublevels,
} = useHybridAuth();

// Display user's VIP info
console.log(`Current level: ${currentSublevelName}`);
console.log(`Points: ${currentUserPoints}`);
console.log(`Points to next level: ${pointsToNextLevel}`);
```

### useVipPublicData

Lightweight hook for public pages (no authentication required).

**File:** `hooks/use-vip-public-data.tsx`

```typescript
/**
 * Hook for VIP public data (no authentication required)
 * Used for marketing pages like loyalty page public view
 * 
 * Use cases:
 * - Loyalty page public view (show VIP tiers to non-logged users)
 * - Marketing pages about VIP program
 * - Any page that needs VIP structure without user-specific data
 */
export function useVipPublicData() {
  // VIP data from Redux (populated by AuthProviderWrapper on app load)
  const vipLevels = useAppSelector(selectVipLevels);
  const allVipSublevels = useAppSelector(selectAllVipSublevels);
  const vipLoading = useAppSelector(selectVipLoading);

  return {
    vipStatuses: vipLevels,
    vipLevels,
    allVipSublevels,
    vipLoading,
  };
}
```

#### Usage Example

```typescript
// On a public page (no login required)
const { vipStatuses, allVipSublevels, vipLoading } = useVipPublicData();

// Display VIP levels to non-authenticated users
return (
  <VipRanksGrid
    vipStatuses={vipStatuses}
    allVipSublevels={allVipSublevels}
  />
);
```

---

## UI Components

### LoyaltyClientContent

Main page component for the Loyalty/VIP page.

**File:** `app/(public)/loyalty/LoyaltyClientContent.tsx`

#### Key Features

1. **Dual-mode rendering**: Supports both authenticated and public views
2. **Current VIP Status**: Shows user's current rank and benefits
3. **VIP Progression**: Visual progress through sublevels
4. **VIP Ranks Grid**: All VIP levels with perks
5. **How to Get Started**: Onboarding section
6. **Terms & Conditions**: Collapsible terms section

```typescript
export default function LoyaltyClientContent() {
  const { user: coreUser } = useHybridAuth();
  const isPublicView = !coreUser;

  // Always call hooks (React rules), but use public data for non-authenticated users
  const publicVipData = useVipPublicData();
  const authenticatedData = useHybridAuth();

  // Determine which data source to use based on auth status
  const {
    vipFirstLoading,
    currentUserPoints,
    currentSublevelName,
    nextSublevel,
    pointsToNextLevel,
    vipStatuses,
    currentRankIndex,
    currentLevelImage,
    currentLevelData,
    vipSublevels,
    allVipSublevels,
    vipGames
  } = isPublicView ? publicDataWithMocks : authenticatedData;

  // For public view, use mock data to show example progression
  const mockCurrentUserPoints = 3500;
  const mockCurrentSublevelName = "Star Seeker";
  // ... more mock data

  return (
    <div>
      {/* Current VIP Status Section */}
      <VipStatusPanel
        currentLevelImage={isPublicView ? mockCurrentLevelImage : currentLevelImage}
        currentSublevelName={isPublicView ? mockCurrentSublevelName : currentSublevelName}
        currentUserPoints={isPublicView ? mockCurrentUserPoints : currentUserPoints}
        isPublicView={isPublicView}
      />
      
      {/* VIP Progression */}
      <VipProgressionSection
        currentUserPoints={currentUserPoints}
        vipSublevels={vipSublevels}
        nextSublevel={nextSublevel}
        isPublicView={isPublicView}
      />

      {/* VIP Ranks Grid */}
      <VipRanksGrid
        vipStatuses={vipStatuses}
        allVipSublevels={allVipSublevels}
        currentRankIndex={isPublicView ? undefined : currentRankIndex}
      />

      {/* VIP Games (only for authenticated users with games) */}
      {!isPublicView && vipGames.length > 0 && (
        <GamesDisplay games={vipGames} />
      )}

      {/* Terms & Conditions */}
      <LoyaltyTermsCollapsible />
    </div>
  );
}
```

### VipRanksGrid

Displays all VIP levels in a responsive grid.

**File:** `components/vip/VipRanksGrid.tsx`

#### Props

```typescript
interface VipRanksGridProps {
  vipStatuses: VipLevelResponseDto[];
  allVipSublevels: VipSublevelResponseDto[];
  currentRankIndex?: number;  // Highlights current user's rank
}
```

#### Key Features

- Responsive grid (1 col mobile, 2-3 col tablet, 3-4 col desktop)
- Shows first and last sublevel badges for each level
- Displays perk values for each level
- Highlights user's current rank

```typescript
const VipCard = ({ status, isCurrentRank }: { 
  status: VipLevelResponseDto; 
  isCurrentRank: boolean 
}) => {
  const sublevels = getSublevelsForVipLevel(status.id);

  return (
    <ZPanel colorScheme={isCurrentRank ? "purpleAccent" : "purple"}>
      {/* Sublevel badges */}
      <div className="sublevel-badges">
        <Image src={sublevels[0]?.image} alt="First sublevel" />
        <Image src={sublevels[sublevels.length - 1]?.image} alt="Last sublevel" />
      </div>
      
      {/* Level name and display title */}
      <h3>{status.name}</h3>
      <span>{status.displayTitle}</span>
      <span>{status.displaySubtitle}</span>

      {/* Perks list */}
      <div className="perks">
        {status.perkValues?.filter(perk => perk.visible).map(perk => (
          <PerkItem key={perk.id} perk={perk} />
        ))}
      </div>

      {/* Current rank indicator */}
      {isCurrentRank && <div className="current-rank-badge">My Rank</div>}
    </ZPanel>
  );
};
```

### VipBenefitsSection

Shows benefits for a specific VIP level.

**File:** `components/vip/VipBenefitsSection.tsx`

```typescript
interface VipBenefitsSectionProps {
  currentLevelData: VipLevelResponseDto | undefined;
  isPublicView?: boolean;
}

export function VipBenefitsSection({ currentLevelData, isPublicView = false }) {
  return (
    <div className={isPublicView ? 'blur-effect' : ''}>
      {/* Display title and subtitle */}
      <div>
        <TrophyIcon />
        <span>{currentLevelData.displayTitle}</span>
        <span>{currentLevelData.displaySubtitle}</span>
      </div>

      {/* Perks list */}
      <div>
        {currentLevelData.perkValues?.filter(perk => perk.visible).map(perk => (
          <PerkItem key={perk.id} perk={perk} />
        ))}
      </div>
    </div>
  );
}

// Perk display component
const PerkItem = ({ perk }: { perk: VipPerkValueResponseDto }) => {
  const renderPerkValue = (value: string) => {
    const lowerValue = value.toLowerCase();
    
    if (lowerValue === 'true') {
      return <CheckIcon className="text-green-400" />;
    } else if (lowerValue === 'false') {
      return <LockIcon className="text-gray-400" />;
    } else {
      return <span>{value}</span>;  // e.g., "5%", "1000 GC"
    }
  };

  return (
    <div>
      <span>{perk.perkTitle}</span>
      {renderPerkValue(perk.value)}
    </div>
  );
};
```

### VipProgressionSection

Shows user's progression through VIP sublevels.

**File:** `components/vip/VipProgressionSection.tsx`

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

export function VipProgressionSection({
  currentSublevelName,
  currentUserPoints,
  nextSublevel,
  pointsToNextLevel,
  vipSublevels,
  onPlayToLevelUp,
  isPublicView = false
}: VipProgressionSectionProps) {
  return (
    <div className={isPublicView ? 'blur-effect' : ''}>
      {/* Current and Next Level Info */}
      <div className="level-info">
        <div>
          <p>Current Rank</p>
          <p>{currentSublevelName}</p>
        </div>
        
        <div>
          <p>Progress</p>
          <p>
            {currentUserPoints} / {nextSublevel?.requiredPoints} Space Gems
          </p>
        </div>
        
        <div>
          <p>Next Rank</p>
          <p>{nextSublevel?.name || 'Max Level'}</p>
        </div>
      </div>

      {/* Sublevel markers on timeline */}
      <div className="sublevel-timeline">
        {vipSublevels.map((sublevel, index) => (
          <div
            key={sublevel.id}
            className={cn(
              'marker',
              sublevel.current && 'current',
              sublevel.achieved && 'achieved'
            )}
            style={{ left: `${calculatePosition(index)}%` }}
          >
            <div className="dot" />
            <span>{sublevel.name}</span>
            <span>{sublevel.requiredPoints} SG</span>
          </div>
        ))}
      </div>

      {/* How to collect Space Gems */}
      <div className="how-to-section">
        <h3>How to Collect Space Gems</h3>
        <ul>
          <li>Play Games</li>
          <li>Participate in Galactic Clashes</li>
          <li>Complete Special Missions</li>
          <li>Special Space Gem Drops</li>
          <li>Refer a Friend</li>
          <li>Special Coin Packages</li>
        </ul>
      </div>
    </div>
  );
}
```

---

## Public vs Authenticated Views

### Detection

```typescript
const { user: coreUser } = useHybridAuth();
const isPublicView = !coreUser;
```

### Public View Features

When `isPublicView = true`:
- Shows VIP levels and sublevels structure
- Uses **mock data** to demonstrate progression
- Applies **blur effect** to sensitive sections
- Shows **"Login to Rank Up"** CTAs
- Does NOT fetch user-specific data

### Authenticated View Features

When `isPublicView = false`:
- Shows user's actual VIP level and points
- Displays user's exclusive VIP games
- Shows real progression and next level info
- Provides **"Play to Level Up"** CTAs

### Mock Data for Public View

```typescript
// Mock data for public view demonstration
const mockCurrentUserPoints = 3500;
const mockCurrentSublevelName = "Star Seeker";
const mockCurrentLevelImage = allVipSublevels[0]?.image;
const mockCurrentLevelData = vipStatuses[0];

// Create mock vipSublevels with progress
const mockVipSublevels = allVipSublevels
  .filter(sub => sub.vip === vipStatuses[0]?.id)
  .sort((a, b) => parseInt(a.requiredPoints) - parseInt(b.requiredPoints))
  .map((sub, index) => ({
    ...sub,
    currentPoints: mockCurrentUserPoints.toString(),
    progress: mockCurrentUserPoints / parseInt(sub.requiredPoints),
    achieved: mockCurrentUserPoints >= parseInt(sub.requiredPoints),
    current: index === 1  // Second sublevel is "current"
  }));
```

---

## Complete Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          VIP/Loyalty Page Flow                                │
└──────────────────────────────────────────────────────────────────────────────┘

[User Opens Loyalty Page]
         │
         ▼
┌─────────────────────────────┐
│ Check Authentication Status │
│ const { user } = useHybrid  │
│ const isPublicView = !user  │
└─────────────────────────────┘
         │
         ├─────────────────────────────────────────┐
         ▼                                         ▼
┌─────────────────────────┐           ┌─────────────────────────┐
│     Public View         │           │   Authenticated View    │
│   (isPublicView=true)   │           │   (isPublicView=false)  │
└─────────────────────────┘           └─────────────────────────┘
         │                                         │
         ▼                                         ▼
┌─────────────────────────┐           ┌─────────────────────────┐
│  useVipPublicData()     │           │   useHybridAuth()       │
│                         │           │                         │
│  • vipStatuses          │           │  • All public data +    │
│  • allVipSublevels      │           │  • currentUserPoints    │
│  • vipLoading           │           │  • currentSublevel      │
└─────────────────────────┘           │  • nextSublevel         │
         │                            │  • vipSublevels         │
         │                            │  • vipGames             │
         │                            │  • pointsToNextLevel    │
         │                            └─────────────────────────┘
         │                                         │
         ▼                                         ▼
┌─────────────────────────┐           ┌─────────────────────────┐
│  Use Mock Data          │           │  Use Real User Data     │
│                         │           │                         │
│  • mockCurrentPoints    │           │  • User's actual points │
│  • mockSublevelName     │           │  • User's sublevel      │
│  • mockVipSublevels     │           │  • User's VIP games     │
│  • Apply blur effects   │           │  • Real progress        │
└─────────────────────────┘           └─────────────────────────┘
         │                                         │
         └────────────────────┬────────────────────┘
                              ▼
                    ┌─────────────────────────┐
                    │    Render Components    │
                    │                         │
                    │  • VipStatusPanel       │
                    │  • VipBenefitsSection   │
                    │  • VipProgressionSection│
                    │  • VipRanksGrid         │
                    │  • GamesDisplay (auth)  │
                    │  • LoyaltyTerms         │
                    └─────────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Public CTAs    │ │ Both Views      │ │ Authenticated   │
│                 │ │                 │ │ CTAs            │
│ "Login to Rank  │ │ VIP Ranks Grid  │ │                 │
│  Up"            │ │ T&C Section     │ │ "Play to Level  │
│                 │ │                 │ │  Up"            │
│ Opens auth      │ │                 │ │                 │
│ popup           │ │                 │ │ Routes to lobby │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

---

## Implementation Checklist

### API Layer Setup

- [ ] Import VIP APIs from CoreBridge:
  - [ ] `VipLevelsApi`
  - [ ] `VipSublevelsApi`
  - [ ] `VipGamesApi`
  - [ ] `VipPerksApi`
  - [ ] `UserVipApi`
- [ ] Configure `APIClient` with authentication

### State Management

- [ ] Create `vipSlice` in Redux
- [ ] Implement actions: `setPublicVipData`, `setUserVipData`, `clearUserVipData`
- [ ] Create selectors for VIP state
- [ ] Configure redux-persist for VIP cache

### React Hooks

- [ ] Implement `useVipPublicData` hook for public pages
- [ ] Integrate VIP data into `useHybridAuth` hook
- [ ] Add computed values (currentUserPoints, pointsToNextLevel, etc.)

### Data Fetching

- [ ] Fetch public VIP data on app load (AuthProviderWrapper)
- [ ] Fetch user VIP data after authentication
- [ ] Clear user VIP data on logout

### UI Components

- [ ] Create `LoyaltyClientContent` main page
- [ ] Create `VipRanksGrid` component
  - [ ] Responsive grid layout
  - [ ] Perk display logic
  - [ ] Current rank highlighting
- [ ] Create `VipBenefitsSection` component
- [ ] Create `VipProgressionSection` component
  - [ ] Progress bar
  - [ ] Sublevel markers
  - [ ] "How to collect" section
- [ ] Create `PerkItem` component with value rendering
- [ ] Create `LoyaltyTermsCollapsible` component

### Public/Authenticated Logic

- [ ] Implement `isPublicView` detection
- [ ] Create mock data for public view
- [ ] Apply blur effects for public view
- [ ] Show appropriate CTAs based on auth state

### Localization

- [ ] Create translation keys for VIP namespace
- [ ] Handle number formatting for points

### Error Handling

- [ ] Handle API errors gracefully
- [ ] Show loading skeleton on first load
- [ ] Show error state with retry button

---

## Translation Keys

Example translation keys needed:

```json
{
  "VIP": {
    "yourCosmicRank": "Your Cosmic Rank",
    "currentSpaceGems": "Current Space Gems:",
    "collectSpaceGems": "Collect {count} more {gems} to reach {nextLevel}",
    "maxLevelReached": "Maximum level reached!",
    "cosmicFleetRankProgression": "Cosmic Fleet Rank Progression",
    "monitorRankAdvancement": "Monitor your rank advancement",
    "currentRank": "Current Rank",
    "nextRank": "Next Rank",
    "progress": "Progress",
    "spaceGems": "Space Gems",
    "maxLevel": "Max Level",
    "cosmicFleetRanks": "Cosmic Fleet Ranks",
    "cosmicFleetDescription": "Discover all the ranks and their benefits",
    "myRank": "My Rank",
    "cosmicFleetEnlistment": "Cosmic Fleet Enlistment",
    "joiningFleetEasy": "Joining the fleet is easy!",
    "enlistInFleet": "Enlist in the Fleet",
    "enlistDescription": "Create your account and start your journey",
    "playGames": "Play Games",
    "playGamesDescription": "Play games to earn Space Gems",
    "secureCommandPrivileges": "Secure Command Privileges",
    "securePrivilegesDescription": "Unlock exclusive rewards and benefits",
    "loginToRankUp": "Login to Rank Up",
    "loginToStartRankingUp": "Login to Start Ranking Up",
    "playToAdvance": "Play to Advance",
    "blastOff": "Blast Off!",
    "stellarNavigatorSpecial": "Stellar Navigator Special",
    "fastTrackDescription": "Fast track your journey through the cosmos",
    "howToCollectSpaceGems": "How to Collect Space Gems",
    "participateInGalacticClashes": "Participate in Galactic Clashes",
    "participateInSpecialMissions": "Complete Special Missions",
    "specialSpaceGemDrops": "Special Space Gem Drops",
    "referAFriend": "Refer a Friend",
    "specialCoinPackages": "Special Coin Packages",
    "nintyDaysWarn": "Points expire after 90 days of inactivity",
    "youNeed": "You need",
    "moreToAdvanceTo": "more to advance to",
    "playToLevelUp": "Play to Level Up"
  }
}
```

---

This documentation provides a complete guide for implementing the VIP/Loyalty system in an external frontend application. The system supports both public marketing views and authenticated user experiences with real-time progression tracking.
