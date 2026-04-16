# Refer a Friend Integration Guide

Questa guida documenta come è implementato il sistema di referral "Refer a Friend" nel frontend Zunado.

## Architettura Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js + React)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                       ReferralsPanel Component                       │   │
│  │                                                                      │   │
│  │  1. Genera/recupera link referral utente                            │   │
│  │  2. Mostra statistiche (crew recruited, qualified, rewards)         │   │
│  │  3. Mostra tabella reward per livello VIP                          │   │
│  │  4. Copy link to clipboard                                          │   │
│  │  5. Terms & Conditions collapsible                                  │   │
│  │                                                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                    /invite/[token] Page                              │   │
│  │                                                                      │   │
│  │  1. Riceve token referral da URL                                    │   │
│  │  2. Salva token in cookie 'invite_token' (7 giorni)                │   │
│  │  3. Redirect a /?authPrompt=register                                │   │
│  │  4. Al registration, backend legge cookie e crea relazione         │   │
│  │                                                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND API                                       │
│                                                                             │
│  REFERRAL LINKS:                                                            │
│  GET  /referral-links/me          - Link referral utente corrente          │
│  POST /referral-links/generate    - Genera o recupera link                 │
│  POST /referral-links/invite      - Invita utenti via email (bulk)         │
│                                                                             │
│  USER REFERRALS:                                                            │
│  GET  /user-referrals/invited     - Chi mi ha invitato                     │
│  GET  /user-referrals/invites     - Chi ho invitato                        │
│                                                                             │
│  REFERRAL SYSTEM:                                                           │
│  GET  /referral-system/my-stats   - Statistiche personali                  │
│  GET  /referral-system/my-invitees - Lista invitati con progressi          │
│  GET  /referral-system/my-rewards - Storico reward ricevuti                │
│  GET  /referral-system/settings   - Configurazione reward per VIP level   │
│  GET  /referral-system/terms      - Terms and conditions                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. APIs Overview

### 1.1 ReferralLinksApi - Gestione Link Referral

```typescript
// Risposta link referral
export interface ReferralLinkResponseDto {
    id: string;
    user: string;        // ID utente proprietario
    code?: string;       // Codice univoco (es. "abc123xyz")
    userEntity?: any;    // Dati utente (opzionale)
}

// Invito bulk via email
export interface BulkInviteDto {
    emails: string[];
}

export interface BulkInviteResponseDto {
    total: number;       // Totale email
    sent: number;        // Email inviate con successo
    failed: string[];    // Email fallite
}

export class ReferralLinksApi {
    private static basePath = "referral-links";

    /**
     * Recupera il link referral dell'utente corrente
     */
    public static async getMyReferralLinks(): Promise<ReferralLinkResponseDto> {
        return APIClient.request<ReferralLinkResponseDto>(
            `${this.basePath}/me`,
            { method: "GET" }
        );
    }

    /**
     * ⭐ Genera o recupera il link referral dell'utente
     * Se esiste già, restituisce quello esistente
     * Se non esiste, ne crea uno nuovo
     */
    public static async generateMyReferralLink(): Promise<ReferralLinkResponseDto> {
        return APIClient.request<ReferralLinkResponseDto>(
            `${this.basePath}/generate`,
            { method: "POST" }
        );
    }

    /**
     * Invia email di invito a più destinatari
     */
    public static async inviteBulk(data: BulkInviteDto): Promise<BulkInviteResponseDto> {
        return APIClient.request<BulkInviteResponseDto>(
            `${this.basePath}/invite`,
            { method: "POST", body: data }
        );
    }
}
```

### 1.2 UserReferralsApi - Relazioni Referral

```typescript
export interface UserReferralResponseDto {
    id: string;
    invitee: string;      // ID dell'invitato
    inviter: string;      // ID dell'invitante
    inviteeUser?: any;    // Dati invitato
    inviterUser?: any;    // Dati invitante
}

export class UserReferralsApi {
    private static basePath = "user-referrals";

    /**
     * Chi ha invitato l'utente corrente (come invitato)
     */
    public static async getMyReferrer(): Promise<UserReferralResponseDto | null> {
        return APIClient.request<UserReferralResponseDto | null>(
            `${this.basePath}/invited`,
            { method: "GET" }
        );
    }

    /**
     * Lista utenti invitati dall'utente corrente
     */
    public static async getMyInvites(): Promise<UserReferralResponseDto[]> {
        return APIClient.request<UserReferralResponseDto[]>(
            `${this.basePath}/invites`,
            { method: "GET" }
        );
    }
}
```

### 1.3 ReferralSystemApi - Sistema Reward

```typescript
// Reward in GC e FC (Sweep Coins)
export interface ReferralRewardsDto {
    gc?: number;    // Gold Coins
    fc?: number;    // Free Coins (Sweep Coins)
}

// Statistiche utente
export interface UserReferralStatsDto {
    crewRecruited: number;    // Totale invitati registrati
    crewQualified: number;    // Invitati che hanno raggiunto un VIP level
    totalGcEarned: number;    // GC guadagnati da referral
    totalFcEarned: number;    // FC guadagnati da referral
    activeInvitees: number;   // Invitati attivi
    lastRewardDate?: Date;    // Data ultimo reward
}

// Progresso singolo invitato
export interface InviteeProgressDto {
    inviteeId: string;
    username?: string;
    email?: string;
    registrationDate: Date;
    currentVipLevelName?: string;
    highestVipLevelName?: string;
    isQualified: boolean;
    totalRewardsEarned: {
        gc: number;
        fc: number;
    };
    lastActivityDate?: Date;
}

// Storico reward ricevuti
export interface ReferralRewardHistoryDto {
    id: string;
    inviteeId: string;
    inviteeUsername?: string;
    vipLevelName: string;        // VIP level che ha triggerato il reward
    rewardData: {
        gc?: number;
        fc?: number;
    };
    rewardDate: Date;
}

// Configurazione reward per VIP level
export interface ReferralSettingsResponseDto {
    id: string;
    vipLevelId: string;
    vipLevel: VipLevelResponseDto;
    inviterRewards: ReferralRewardsDto;   // Reward per chi invita
    inviteeRewards?: ReferralRewardsDto;  // Reward per chi è invitato
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Terms and conditions
export interface ReferralTermsDto {
    inviterTerms?: string;    // Termini per chi invita
    inviteeTerms?: string;    // Termini per chi è invitato
    isEnabled?: boolean;      // Se il sistema è attivo
}

export class ReferralSystemApi {
    private static basePath = "referral-system";

    /**
     * ⭐ Statistiche referral dell'utente corrente
     */
    public static async getMyReferralStats(): Promise<UserReferralStatsDto> {
        return APIClient.request<UserReferralStatsDto>(
            `${this.basePath}/my-stats`,
            { method: "GET" }
        );
    }

    /**
     * Lista invitati con dettagli progressi
     */
    public static async getMyInvitees(
        query: { page?: number; limit?: number } = {}
    ): Promise<{
        data: InviteeProgressDto[];
        meta: { total: number; page: number; limit: number; pageCount: number };
    }> {
        return APIClient.request(
            `${this.basePath}/my-invitees`,
            { method: "GET", query }
        );
    }

    /**
     * Storico reward ricevuti
     */
    public static async getMyRewardHistory(
        query: { page?: number; limit?: number } = {}
    ): Promise<{
        data: ReferralRewardHistoryDto[];
        meta: { total: number; page: number; limit: number; pageCount: number };
    }> {
        return APIClient.request(
            `${this.basePath}/my-rewards`,
            { method: "GET", query }
        );
    }

    /**
     * ⭐ Configurazione reward attivi (per mostrare tabella reward)
     */
    public static async getActiveSettings(): Promise<ReferralSettingsResponseDto[]> {
        return APIClient.request<ReferralSettingsResponseDto[]>(
            `${this.basePath}/settings`,
            { method: "GET" }
        );
    }

    /**
     * Terms and conditions del sistema referral
     */
    public static async getReferralTerms(): Promise<ReferralTermsDto> {
        return APIClient.request<ReferralTermsDto>(
            `${this.basePath}/terms`,
            { method: "GET" }
        );
    }
}
```

---

## 2. Invite Token Page (`/invite/[token]`)

Quando un utente clicca su un link referral, viene portato a questa pagina che salva il token in un cookie.

### 2.1 Implementazione

```tsx
'use client';

import Cookies from 'js-cookie';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function InvitePage() {
    const router = useRouter();
    const params = useParams();
    const token = params?.token as string;

    useEffect(() => {
        if (token) {
            // Determina se siamo in sviluppo locale
            const isLocal = typeof window !== 'undefined' &&
                (location.hostname === 'localhost' || /^[0-9:.]+$/.test(location.hostname));

            // Estrai root domain per cookie cross-subdomain
            const getDomainFromUrl = (url: string): string | undefined => {
                try {
                    const urlObj = new URL(url);
                    const hostname = urlObj.hostname;
                    const parts = hostname.split('.');
                    if (parts.length >= 2) {
                        return '.' + parts.slice(-2).join('.');
                    }
                    return undefined;
                } catch {
                    return undefined;
                }
            };

            // Opzioni cookie
            const cookieOptions: {
                expires: number;
                path: string;
                domain?: string;
                sameSite?: 'strict' | 'lax' | 'none';
                secure?: boolean;
            } = {
                expires: 7,   // 7 giorni
                path: '/'
            };

            // In produzione, configura per cross-subdomain
            if (!isLocal) {
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_API_URL;
                const rootDomain = baseUrl ? getDomainFromUrl(baseUrl) : undefined;

                if (rootDomain) {
                    cookieOptions.domain = rootDomain;
                    cookieOptions.sameSite = 'none';
                    cookieOptions.secure = true;
                }
            }

            // Salva token nel cookie
            Cookies.set('invite_token', token, cookieOptions);

            // Redirect alla home con prompt di registrazione
            router.push('/?authPrompt=register');
        } else {
            router.push('/');
        }
    }, [token, router]);

    return null; // Pagina invisibile - solo redirect
}
```

### 2.2 Flow Completo Invito

```
1. Utente A condivide link: https://app.zunado.com/invite/abc123xyz
   ↓
2. Utente B clicca sul link
   ↓
3. /invite/[token] salva token in cookie 'invite_token'
   ↓
4. Redirect a /?authPrompt=register (apre modal registrazione)
   ↓
5. Utente B si registra
   ↓
6. Backend legge cookie 'invite_token' durante registrazione
   ↓
7. Backend crea relazione UserReferral (inviter=A, invitee=B)
   ↓
8. Quando B raggiunge un VIP level, A riceve i reward
```

---

## 3. ReferralsPanel Component

### 3.1 Stati e Fetch Iniziale

```typescript
const [linkData, setLinkData] = useState<ReferralLinkResponseDto | null>(null);
const [stats, setStats] = useState<UserReferralStatsDto | null>(null);
const [terms, setTerms] = useState<ReferralTermsDto | null>(null);
const [activeSettings, setActiveSettings] = useState<ReferralSettingsResponseDto[] | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

// Costruisci URL completo
const referralLink = linkData?.code 
    ? `https://app.zunado.com/invite/${linkData.code}` 
    : '';

useEffect(() => {
    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch parallelo di tutti i dati necessari
            const [linkData, statsData, termsData, settingsData] = await Promise.all([
                ReferralLinksApi.generateMyReferralLink(),  // Genera se non esiste
                ReferralSystemApi.getMyReferralStats(),
                ReferralSystemApi.getReferralTerms(),
                ReferralSystemApi.getActiveSettings()
            ]);

            setLinkData(linkData);
            setStats(statsData);
            setTerms(termsData);
            setActiveSettings(settingsData);

        } catch (err) {
            console.error("Failed to fetch referral data:", err);
            setError("Failed to load referral data. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    fetchData();
}, []);
```

### 3.2 Copy Link Handler

```typescript
const handleCopyCode = () => {
    if (!referralLink) return;
    
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied to clipboard!");
};
```

### 3.3 Formattazione Reward

```typescript
const formatRewards = (rewards?: { gc?: number; fc?: number }): string => {
    if (!rewards) return "";
    
    const parts: string[] = [];
    
    if (typeof rewards.gc === "number" && rewards.gc > 0) {
        parts.push(`${rewards.gc.toLocaleString('en-US')} GC`);
    }
    
    if (typeof rewards.fc === "number" && rewards.fc > 0) {
        parts.push(`${rewards.fc.toLocaleString('en-US')} FREE SC`);
    }
    
    return parts.join(" + ");
};
```

### 3.4 Componente Completo

```tsx
'use client';

import { useState, useEffect } from 'react';
import { 
    ReferralLinksApi, 
    ReferralSystemApi,
    ReferralLinkResponseDto,
    UserReferralStatsDto,
    ReferralTermsDto,
    ReferralSettingsResponseDto
} from 'corebridge';
import { Copy, Loader2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export function ReferralsPanel() {
    const [linkData, setLinkData] = useState<ReferralLinkResponseDto | null>(null);
    const [stats, setStats] = useState<UserReferralStatsDto | null>(null);
    const [terms, setTerms] = useState<ReferralTermsDto | null>(null);
    const [activeSettings, setActiveSettings] = useState<ReferralSettingsResponseDto[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [termsOpen, setTermsOpen] = useState(false);

    const referralLink = linkData?.code 
        ? `https://app.zunado.com/invite/${linkData.code}` 
        : '';

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [link, statsData, termsData, settings] = await Promise.all([
                    ReferralLinksApi.generateMyReferralLink(),
                    ReferralSystemApi.getMyReferralStats(),
                    ReferralSystemApi.getReferralTerms(),
                    ReferralSystemApi.getActiveSettings()
                ]);
                setLinkData(link);
                setStats(statsData);
                setTerms(termsData);
                setActiveSettings(settings);
            } catch (err) {
                console.error("Failed to fetch referral data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleCopyCode = () => {
        if (!referralLink) return;
        navigator.clipboard.writeText(referralLink);
        toast.success("Referral link copied to clipboard!");
    };

    const formatRewards = (rewards?: { gc?: number; fc?: number }): string => {
        if (!rewards) return "";
        const parts: string[] = [];
        if (rewards.gc && rewards.gc > 0) parts.push(`${rewards.gc.toLocaleString()} GC`);
        if (rewards.fc && rewards.fc > 0) parts.push(`${rewards.fc.toLocaleString()} FREE SC`);
        return parts.join(" + ");
    };

    // Calcola totale reward possibili
    const totalRewards = (activeSettings ?? []).reduce(
        (acc, s) => ({
            gc: acc.gc + (s.inviterRewards?.gc ?? 0),
            fc: acc.fc + (s.inviterRewards?.fc ?? 0)
        }),
        { gc: 0, fc: 0 }
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 p-4">
            {/* === SEZIONE 1: Link Referral === */}
            <div className="bg-gray-800 rounded-lg p-4">
                <h2 className="text-lg font-bold text-white mb-3">Your Referral Link</h2>
                <div className="relative">
                    <input
                        type="text"
                        value={referralLink}
                        readOnly
                        className="w-full bg-gray-900 text-white p-3 pr-12 rounded-lg font-mono text-sm"
                        onClick={handleCopyCode}
                    />
                    <button
                        onClick={handleCopyCode}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded"
                    >
                        <Copy className="w-5 h-5 text-purple-400" />
                    </button>
                </div>
            </div>

            {/* === SEZIONE 2: Come Funziona === */}
            <div className="space-y-4">
                <h2 className="text-lg font-bold text-center text-purple-300">
                    Recruiting Your Crew
                </h2>

                {/* Step 1: Requisiti */}
                <div className="bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            01
                        </div>
                        <p className="text-white">
                            <span className="font-bold">Rank Up</span> and become a{' '}
                            <span className="font-bold">Star Seeker</span>—then you're eligible to refer friends.
                        </p>
                    </div>
                </div>

                {/* Step 2: Tabella Reward */}
                <div className="bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            02
                        </div>
                        <p className="text-white">
                            Once they join and hit new ranks, <span className="font-bold">you score:</span>
                        </p>
                    </div>

                    {/* Header tabella */}
                    <div className="flex justify-between text-sm text-gray-400 mb-2">
                        <span>Friend's Rank Achieved</span>
                        <span>Your Reward</span>
                    </div>
                    <div className="border-t border-gray-700 mb-2" />

                    {/* Righe reward per VIP level */}
                    <div className="space-y-2">
                        {(activeSettings ?? [])
                            .sort((a, b) => (a.vipLevel?.pointsNeeded ?? 0) - (b.vipLevel?.pointsNeeded ?? 0))
                            .map((setting) => (
                                <div key={setting.id} className="flex justify-between text-white">
                                    <span className="font-medium">
                                        {setting.vipLevel?.name || 'VIP'}
                                    </span>
                                    <span className="text-purple-300">
                                        {formatRewards(setting.inviterRewards)}
                                    </span>
                                </div>
                            ))}
                    </div>

                    <div className="border-t border-gray-700 my-2" />

                    {/* Totale */}
                    <p className="text-center text-white">
                        That's up to{' '}
                        <span className="text-purple-300 font-bold">
                            {totalRewards.gc.toLocaleString()} GC
                        </span>
                        {' + '}
                        <span className="text-purple-300 font-bold">
                            {totalRewards.fc.toLocaleString()} FREE SC
                        </span>
                        {' per friend!'}
                    </p>
                </div>
            </div>

            {/* === SEZIONE 3: Statistiche === */}
            <div>
                <h2 className="text-lg font-bold text-center text-purple-300 mb-4">
                    Track Your Cosmic Crew
                </h2>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-800 p-4 rounded-lg text-center">
                        <p className="text-gray-400 text-sm">Crew Recruited</p>
                        <p className="text-3xl font-bold text-purple-300">
                            {stats?.crewRecruited ?? 0}
                        </p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg text-center">
                        <p className="text-gray-400 text-sm">Crew Qualified</p>
                        <p className="text-3xl font-bold text-purple-300">
                            {stats?.crewQualified ?? 0}
                        </p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg text-center">
                        <p className="text-gray-400 text-sm">GC Earned</p>
                        <p className="text-3xl font-bold text-purple-300">
                            {(stats?.totalGcEarned ?? 0).toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg text-center">
                        <p className="text-gray-400 text-sm">SC Earned</p>
                        <p className="text-3xl font-bold text-purple-300">
                            {(stats?.totalFcEarned ?? 0).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            {/* === SEZIONE 4: Terms & Conditions === */}
            {terms?.isEnabled && (
                <div className="bg-gray-800 rounded-lg">
                    <button
                        onClick={() => setTermsOpen(!termsOpen)}
                        className="w-full p-4 flex items-center justify-between"
                    >
                        <span className="text-purple-300 font-medium">Terms and Conditions</span>
                        <ChevronDown 
                            className={`w-5 h-5 text-purple-300 transition-transform ${termsOpen ? 'rotate-180' : ''}`} 
                        />
                    </button>
                    {termsOpen && (
                        <div className="px-4 pb-4 space-y-4">
                            {terms.inviterTerms && (
                                <div>
                                    <h3 className="text-purple-300 font-medium mb-2">Inviter Terms</h3>
                                    <p className="text-gray-400 text-sm whitespace-pre-wrap">
                                        {terms.inviterTerms}
                                    </p>
                                </div>
                            )}
                            {terms.inviteeTerms && (
                                <div>
                                    <h3 className="text-purple-300 font-medium mb-2">Invitee Terms</h3>
                                    <p className="text-gray-400 text-sm whitespace-pre-wrap">
                                        {terms.inviteeTerms}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
```

---

## 4. Invio Email Bulk

```tsx
'use client';

import { useState } from 'react';
import { ReferralLinksApi } from 'corebridge';
import { toast } from 'sonner';

export function BulkInviteForm() {
    const [emails, setEmails] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Parse emails (comma or newline separated)
        const emailList = emails
            .split(/[,\n]/)
            .map(e => e.trim())
            .filter(e => e.length > 0 && e.includes('@'));

        if (emailList.length === 0) {
            toast.error('Please enter at least one valid email address');
            return;
        }

        setLoading(true);
        try {
            const result = await ReferralLinksApi.inviteBulk({ emails: emailList });
            
            toast.success(`Sent ${result.sent} of ${result.total} invites`);
            
            if (result.failed.length > 0) {
                toast.warning(`Failed to send to: ${result.failed.join(', ')}`);
            }

            setEmails('');
        } catch (error) {
            console.error('Failed to send invites:', error);
            toast.error('Failed to send invites');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-white mb-2">
                    Enter email addresses (comma or newline separated)
                </label>
                <textarea
                    value={emails}
                    onChange={(e) => setEmails(e.target.value)}
                    placeholder="friend1@email.com, friend2@email.com"
                    className="w-full h-32 bg-gray-800 text-white p-3 rounded-lg"
                />
            </div>
            <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg disabled:opacity-50"
            >
                {loading ? 'Sending...' : 'Send Invites'}
            </button>
        </form>
    );
}
```

---

## 5. Dettaglio Invitati

```tsx
'use client';

import { useState, useEffect } from 'react';
import { ReferralSystemApi, InviteeProgressDto } from 'corebridge';

export function InviteesList() {
    const [invitees, setInvitees] = useState<InviteeProgressDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);

    useEffect(() => {
        const fetchInvitees = async () => {
            try {
                setLoading(true);
                const result = await ReferralSystemApi.getMyInvitees({ page, limit: 10 });
                
                if (page === 1) {
                    setInvitees(result.data);
                } else {
                    setInvitees(prev => [...prev, ...result.data]);
                }
                
                setHasMore(result.meta.page < result.meta.pageCount);
            } catch (error) {
                console.error('Failed to fetch invitees:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInvitees();
    }, [page]);

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Your Crew</h2>

            {invitees.map((invitee) => (
                <div key={invitee.inviteeId} className="bg-gray-800 p-4 rounded-lg">
                    <div className="flex justify-between items-center">
                        <div>
                            <p className="text-white font-medium">
                                {invitee.username || invitee.email || 'Anonymous'}
                            </p>
                            <p className="text-gray-400 text-sm">
                                Joined: {new Date(invitee.registrationDate).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-purple-300 font-medium">
                                {invitee.currentVipLevelName || 'New'}
                            </p>
                            {invitee.isQualified && (
                                <span className="text-green-400 text-xs">✓ Qualified</span>
                            )}
                        </div>
                    </div>
                    
                    {invitee.totalRewardsEarned && (
                        <div className="mt-2 pt-2 border-t border-gray-700 text-sm">
                            <span className="text-gray-400">Rewards earned: </span>
                            <span className="text-purple-300">
                                {invitee.totalRewardsEarned.gc} GC + {invitee.totalRewardsEarned.fc} SC
                            </span>
                        </div>
                    )}
                </div>
            ))}

            {hasMore && (
                <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={loading}
                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                >
                    {loading ? 'Loading...' : 'Load More'}
                </button>
            )}
        </div>
    );
}
```

---

## 6. Flow Diagram: Sistema Reward

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           REFERRAL REWARD FLOW                              │
└─────────────────────────────────────────────────────────────────────────────┘

  INVITER (Utente A)                          INVITEE (Utente B)
         │                                            │
         │  1. Condivide link referral                │
         │  ──────────────────────────────────────►   │
         │  https://app.zunado.com/invite/abc123      │
         │                                            │
         │                                    2. Clicca link
         │                                            │
         │                                    3. Cookie salvato
         │                                            │
         │                                    4. Si registra
         │                                            │
         │  ◄──────────────────────────────────────   │
         │  5. Relazione UserReferral creata          │
         │                                            │
         │        +1 crewRecruited                    │
         │                                            │
         │                                    6. Gioca e accumula
         │                                       VIP points
         │                                            │
         │                                    7. Raggiunge VIP Level
         │                                       (es. Star Seeker)
         │                                            │
         │  ◄──────────────────────────────────────   │
         │  8. Backend trigghera reward               │
         │                                            │
         │  9. +500 GC, +5 SC                         │
         │        +1 crewQualified                    │
         │                                            │
         ▼                                            ▼
```

---

## 7. Variabili d'Ambiente

```env
# Base URL per costruire link referral
NEXT_PUBLIC_BASE_URL=https://app.zunado.com

# Oppure
NEXT_PUBLIC_API_URL=https://api.zunado.com
```

---

## 8. Checklist Implementazione

### API Layer
- [ ] Implementa `ReferralLinksApi` (generate, getMyReferralLinks, inviteBulk)
- [ ] Implementa `UserReferralsApi` (getMyReferrer, getMyInvites)
- [ ] Implementa `ReferralSystemApi` (stats, invitees, rewards, settings, terms)
- [ ] Definisci tutti i DTOs

### Invite Flow
- [ ] Crea pagina `/invite/[token]`
- [ ] Salva token in cookie con opzioni corrette
- [ ] Redirect a registrazione con `?authPrompt=register`
- [ ] Backend legge cookie durante registrazione

### ReferralsPanel Component
- [ ] Fetch e mostra link referral
- [ ] Copy to clipboard
- [ ] Mostra tabella reward per VIP level
- [ ] Mostra statistiche (crewRecruited, crewQualified, GC/SC earned)
- [ ] Terms & conditions collapsible

### Features Aggiuntive
- [ ] Lista invitati con progressi
- [ ] Storico reward ricevuti
- [ ] Bulk invite via email
- [ ] Integrazione share (WhatsApp, Telegram, etc.)

### Testing
- [ ] Testa flow completo invito
- [ ] Verifica cookie cross-subdomain in produzione
- [ ] Testa generazione link per nuovi utenti
- [ ] Verifica calcolo reward corretto
