# Authentication & Profile Integration Guide

Questa guida documenta come l'autenticazione e la gestione del profilo utente sono implementate nel frontend Zunado, per facilitare l'integrazione in altri progetti frontend.

## Architettura Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────┐     ┌──────────────────────────────────────┐  │
│  │  AuthProvider   │────▶│     AuthProviderWrapper              │  │
│  │   (CoreBridge)  │     │  (sincronizza con Redux & PostHog)   │  │
│  └────────┬────────┘     └──────────────────────────────────────┘  │
│           │                                                         │
│           ▼                                                         │
│  ┌─────────────────┐     ┌──────────────────────────────────────┐  │
│  │    useAuth()    │     │           useHybridAuth()            │  │
│  │   (CoreBridge)  │────▶│  (cache Redux + validazione server)  │  │
│  └─────────────────┘     └──────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     APIClient (HTTP)                         │   │
│  │         credentials: 'include' (HTTP-only cookies)           │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          BACKEND API                                │
│                                                                     │
│  POST /auth/login          - Login con email/password               │
│  POST /auth/register       - Registrazione nuovo utente             │
│  POST /auth/logout         - Logout (invalida sessione)             │
│  GET  /auth/me             - Dati utente autenticato                │
│  POST /auth/forgot-password - Richiesta reset password              │
│  POST /auth/reset-password  - Reset password con token              │
│  POST /auth/change-password - Cambio password (autenticato)         │
│  GET  /auth/google         - OAuth Google redirect                  │
│  GET  /auth/facebook       - OAuth Facebook redirect                │
│                                                                     │
│  GET  /profile/me          - Profilo completo utente                │
│  PATCH /profile/me         - Aggiornamento profilo                  │
│  GET  /profile/me/verification - Stato verifica (KYC, phone)        │
│  GET  /profile/me/consents - Consensi marketing utente              │
│  PATCH /profile/me/consents - Aggiorna consensi                     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 1. APIClient - Layer HTTP Base

Il client HTTP è la base di tutte le chiamate API. Gestisce automaticamente JSON, cookies HTTP-only, e errori.

### Configurazione

```typescript
// Imposta l'URL base dell'API
APIClient.setBaseUrl(process.env.NEXT_PUBLIC_API_URL);

// Opzionale: abilita logging per debug
APIClient.enableLogging(true);
```

### Implementazione Minima

```typescript
export interface RequestOptions {
    method?: string;
    query?: { [key: string]: any };
    body?: any;
    headers?: { [key: string]: string };
    cookies?: { [key: string]: string };
}

export class APIClient {
    private static baseUrl: string = '';

    static setBaseUrl(url: string): void {
        this.baseUrl = url;
    }

    static getBaseUrl(): string {
        return this.baseUrl;
    }

    public static async request<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const url = new URL(endpoint, this.baseUrl);
        
        // Aggiunge query params
        if (options.query) {
            Object.keys(options.query).forEach(key => {
                if (options.query![key] !== undefined) {
                    url.searchParams.append(key, options.query![key].toString());
                }
            });
        }

        const headers: Record<string, string> = { ...options.headers };
        
        // Imposta Content-Type per richieste con body
        if (options.body !== undefined) {
            headers['Content-Type'] = 'application/json';
        }

        const fetchOptions: RequestInit = {
            method: options.method || 'GET',
            headers,
            body: options.body ? JSON.stringify(options.body) : undefined,
            credentials: 'include' // ⚠️ IMPORTANTE: include cookies HTTP-only
        };

        const response = await fetch(url.toString(), fetchOptions);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || `HTTP error ${response.status}`);
        }

        if (response.status === 204) {
            return null as T;
        }

        return response.json();
    }
}
```

---

## 2. AuthApi - Chiamate Autenticazione

### DTOs (Data Transfer Objects)

```typescript
// Login
export interface LoginDto {
    email: string;
    password: string;
    deviceFingerprint?: object; // Opzionale per antifrode
}

export interface LoginResponseDto {
    sessionId: string;
    user: UserDto;
}

// Registrazione
export interface RegisterDto {
    email: string;
    password: string;
    username: string;
    date_of_birth: string;
    given_name: string;
    family_name: string;
    state_uuid: string;      // UUID dello stato USA
    phone_number?: string;
    sex?: string;
    deviceFingerprint?: object;
}

// User base
export interface UserDto {
    id: string;
    email: string | null;
    username: string | null;
    permissions: string[];
    phone: string | null;
    state: string | null;
    given_name: string | null;
    family_name: string | null;
    date_of_birth: Date | null;
    phone_verified: boolean | null;
    kyc: boolean | null;
    email_verified: boolean | null;
    picture: string | null;
    status: string | null;
}

// Password reset
export interface RequestPasswordResetDto {
    email: string;
}

export interface ResetPasswordDto {
    token: string;
    newPassword: string;
    confirmPassword: string;
}

export interface ChangePasswordDto {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

// Tipi di errore
export type AuthError = {
    statusCode: number;
    message: string;
    error: string;
    provider?: string;
    type?: string;
}
```

### Implementazione AuthApi

```typescript
export class AuthApi {
    
    /**
     * Login con email e password
     * Il backend imposta un cookie HTTP-only con la sessione
     */
    static login(data: LoginDto): Promise<LoginResponseDto | AuthError> {
        return APIClient.request<LoginResponseDto | AuthError>('/auth/login', {
            method: 'POST',
            body: data
        });
    }

    /**
     * Registrazione nuovo utente
     * Il backend imposta un cookie HTTP-only con la sessione
     */
    static register(data: RegisterDto): Promise<LoginResponseDto | AuthError> {
        return APIClient.request<LoginResponseDto | AuthError>('/auth/register', {
            method: 'POST',
            body: data
        });
    }

    /**
     * Logout - invalida la sessione e cancella il cookie
     */
    static logout(): Promise<{ success: boolean } | AuthError> {
        return APIClient.request<{ success: boolean } | AuthError>('/auth/logout', {
            method: 'POST',
            body: {}
        });
    }

    /**
     * Recupera i dati dell'utente autenticato
     * Usa il cookie HTTP-only per l'autenticazione
     */
    static getProfile(): Promise<UserDto | AuthError> {
        return APIClient.request<UserDto | AuthError>('/auth/me', {
            method: 'GET'
        });
    }

    /**
     * Richiede reset password via email
     */
    static requestPasswordReset(data: RequestPasswordResetDto): Promise<{ success: boolean; message: string } | AuthError> {
        return APIClient.request('/auth/forgot-password', {
            method: 'POST',
            body: data
        });
    }

    /**
     * Resetta la password con il token ricevuto via email
     */
    static resetPassword(data: ResetPasswordDto): Promise<{ success: boolean; message: string } | AuthError> {
        return APIClient.request('/auth/reset-password', {
            method: 'POST',
            body: data
        });
    }

    /**
     * Cambia password (utente già autenticato)
     */
    static changePassword(data: ChangePasswordDto): Promise<{ success: boolean; message: string } | AuthError> {
        return APIClient.request('/auth/change-password', {
            method: 'POST',
            body: data
        });
    }

    /**
     * URL per OAuth Google
     */
    static getGoogleAuthUrl(): string {
        return `${APIClient.getBaseUrl()}/auth/google`;
    }

    /**
     * URL per OAuth Facebook
     */
    static getFacebookAuthUrl(): string {
        return `${APIClient.getBaseUrl()}/auth/facebook`;
    }
}
```

---

## 3. ProfileApi - Gestione Profilo

### DTOs Profilo

```typescript
export interface ProfileResponseDto {
    sub: string;                    // ID utente
    email?: string;
    username?: string;
    given_name?: string;
    family_name?: string;
    picture?: string;
    email_verified?: boolean;
    phone_verified?: boolean;
    kyc?: boolean;
    phone?: string;
    state?: string;
    stateInfo?: StateInfoDto | null;
    address?: string;
    city?: string;
    postal_code?: string;
    created_at?: Date;
    updated_at?: Date;
    last_activity_at?: Date;
    status?: string;
    date_of_birth?: Date;
    sex?: string;
    permissions?: Record<string, string[]>;
    roles?: RoleDto[];
    wallets?: WalletDto[];
    vipLevelId?: string;
    vipLevelName?: string;
    userPoints?: string;
    session_id?: string;
}

export interface UpdateProfileDto {
    username?: string;
    given_name?: string;
    family_name?: string;
    email?: string;
    phone?: string;
    picture?: string | null;
    address?: string;
    city?: string;
    postal_code?: string;
    state?: string;
    date_of_birth?: string | Date;
    sex?: string;
}

export interface VerificationResponseDto {
    phone_verified: boolean;
    soft_kyc_verified: boolean;
    kyc: boolean;
    amlVerified: boolean;
}

export interface UserConsent {
    opted_in: boolean;
    type: 'email' | 'sms' | 'telephone' | 'postMail' | 'siteNotification' | 'pushNotification';
}
```

### Implementazione ProfileApi

```typescript
export class ProfileApi {
    private static basePath = 'profile';

    /**
     * Recupera il profilo completo dell'utente autenticato
     */
    public static async getMyProfile(): Promise<ProfileResponseDto> {
        return APIClient.request<ProfileResponseDto>(`${this.basePath}/me`, {
            method: 'GET'
        });
    }

    /**
     * Aggiorna il profilo dell'utente autenticato
     */
    public static async updateMyProfile(updateData: UpdateProfileDto): Promise<ProfileResponseDto> {
        return APIClient.request<ProfileResponseDto>(`${this.basePath}/me`, {
            method: 'PATCH',
            body: updateData
        });
    }

    /**
     * Recupera lo stato di verifica dell'utente
     */
    public static async getMyVerification(): Promise<VerificationResponseDto> {
        return APIClient.request<VerificationResponseDto>(`${this.basePath}/me/verification`, {
            method: 'GET'
        });
    }

    /**
     * Recupera i consensi marketing dell'utente
     */
    public static async getMyConsents(): Promise<{ consents: UserConsent[] }> {
        return APIClient.request(`${this.basePath}/me/consents`, {
            method: 'GET'
        });
    }

    /**
     * Aggiorna i consensi marketing dell'utente
     */
    public static async updateMyConsents(updateData: { consents: UserConsent[] }): Promise<void> {
        return APIClient.request<void>(`${this.basePath}/me/consents`, {
            method: 'PATCH',
            body: updateData
        });
    }

    /**
     * Recupera i permessi dell'utente autenticato
     */
    public static async getMyPermissions(): Promise<Record<string, string[]>> {
        return APIClient.request(`${this.basePath}/me/permissions`, {
            method: 'GET'
        });
    }

    /**
     * Recupera i ruoli dell'utente autenticato
     */
    public static async getMyRoles(): Promise<RoleDto[]> {
        return APIClient.request(`${this.basePath}/me/roles`, {
            method: 'GET'
        });
    }
}
```

---

## 4. UserData Class - Modello Utente

La classe `UserData` incapsula i dati dell'utente con getter type-safe.

```typescript
export class UserData {
    private id: string;
    private email: string | null;
    private username: string | null;
    private permissions: Record<string, string[]>;
    private roles: RoleDto[];
    private phone: string | null;
    private state: string | null;
    private givenName: string | null;
    private familyName: string | null;
    private dateOfBirth: Date | null;
    private sex: string | null;
    private phoneVerified: boolean | null;
    private kyc: boolean | null;
    private emailVerified: boolean | null;
    private picture: string | null;
    private wallets: WalletDto[] | null;
    private vipLevelId: string | null;
    private vipLevelName: string | null;
    private session_id: string | null;
    // ... altri campi

    constructor(data?: ProfileResponseDto) {
        if (data) {
            this.id = data.sub;
            this.email = data.email || null;
            this.username = data.username || null;
            this.permissions = data.permissions || {};
            this.roles = data.roles || [];
            this.phone = data.phone || null;
            this.state = data.state || null;
            this.givenName = data.given_name || null;
            this.familyName = data.family_name || null;
            this.dateOfBirth = data.date_of_birth || null;
            this.sex = data.sex || null;
            this.phoneVerified = data.phone_verified || null;
            this.kyc = data.kyc || null;
            this.emailVerified = data.email_verified || null;
            this.picture = data.picture || null;
            this.wallets = data.wallets || null;
            this.vipLevelId = data.vipLevelId || null;
            this.vipLevelName = data.vipLevelName || null;
            this.session_id = data.session_id || null;
        } else {
            // Inizializza con valori default
            this.id = '';
            this.email = null;
            // ... etc
        }
    }

    // Getters
    public getId(): string { return this.id; }
    public getEmail(): string | null { return this.email; }
    public getUsername(): string | null { return this.username; }
    public getPermissions(): Record<string, string[]> { return this.permissions; }
    public getRoles(): RoleDto[] { return this.roles; }
    public getPhone(): string | null { return this.phone; }
    public getState(): string | null { return this.state; }
    public getGivenName(): string | null { return this.givenName; }
    public getFamilyName(): string | null { return this.familyName; }
    public getDateOfBirth(): Date | null { return this.dateOfBirth; }
    public getSex(): string | null { return this.sex; }
    public isPhoneVerified(): boolean | null { return this.phoneVerified; }
    public isKyc(): boolean | null { return this.kyc; }
    public isEmailVerified(): boolean | null { return this.emailVerified; }
    public getPicture(): string | null { return this.picture; }
    public getWallets(): WalletDto[] | null { return this.wallets; }
    public getVipLevelId(): string | null { return this.vipLevelId; }
    public getVipLevelName(): string | null { return this.vipLevelName; }
    public getSessionId(): string | null { return this.session_id; }

    // Utility methods
    public getFullName(): string {
        const parts = [this.givenName, this.familyName].filter(part => part !== null);
        return parts.length > 0 ? parts.join(' ') : '';
    }

    public hasPermission(permission: string): boolean {
        // Formato: "resource:action" es. "users:read"
        const [resource, action] = permission.split(':');
        return this.permissions[resource]?.includes(action) ?? false;
    }

    public hasRole(roleId: string): boolean {
        return this.roles.some(role => role.id === roleId);
    }

    public hasRoleByName(roleName: string): boolean {
        return this.roles.some(role => role.name === roleName);
    }

    public static fromProfileResponse(profile: ProfileResponseDto): UserData {
        return new UserData(profile);
    }
}
```

---

## 5. AuthContext & AuthProvider - React Context

### Implementazione AuthContext

```typescript
'use client';

import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';

export interface AuthContextType {
    user: UserData | null;
    userLoading: boolean;
    error: string | null;
    login: (credentials: LoginDto) => Promise<void>;
    logout: () => Promise<void>;
    requestPasswordReset: (email: string) => Promise<boolean>;
    resetPassword: (token: string, newPassword: string, confirmPassword: string) => Promise<boolean>;
    refreshUser: () => Promise<void>;
    clearError: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
    onLoginSuccess?: (user: UserData) => void;
    onLogoutSuccess?: () => void;
    onUserChange?: (user: UserData | null) => void;
}

export function AuthProvider({ 
    children, 
    onLoginSuccess, 
    onLogoutSuccess, 
    onUserChange 
}: AuthProviderProps) {
    const [user, setUser] = useState<UserData | null>(null);
    const [userLoading, setUserLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch user data dal server
    const fetchUserData = useCallback(async () => {
        try {
            setUserLoading(true);
            setError(null);
            
            const profile = await ProfileApi.getMyProfile();
            const userData = UserData.fromProfileResponse(profile);
            setUser(userData);
            
            onUserChange?.(userData);
        } catch (err) {
            setUser(null);
            onUserChange?.(null);
            console.error('Failed to fetch user:', err);
        } finally {
            setUserLoading(false);
        }
    }, [onUserChange]);

    // Al mount, verifica se l'utente è già autenticato
    useEffect(() => {
        fetchUserData();
    }, [fetchUserData]);

    // Login
    const login = useCallback(async (credentials: LoginDto) => {
        setError(null);
        
        const response = await AuthApi.login(credentials);
        
        if ('error' in response) {
            setError(response.message);
            throw new Error(response.message);
        }
        
        // Dopo login, fetch profilo completo
        await fetchUserData();
        
        if (user) {
            onLoginSuccess?.(user);
        }
    }, [fetchUserData, onLoginSuccess, user]);

    // Logout
    const logout = useCallback(async () => {
        await AuthApi.logout();
        setUser(null);
        onLogoutSuccess?.();
        onUserChange?.(null);
    }, [onLogoutSuccess, onUserChange]);

    // Request password reset
    const requestPasswordReset = useCallback(async (email: string) => {
        try {
            setError(null);
            await AuthApi.requestPasswordReset({ email });
            return true;
        } catch (err) {
            setError('Password reset request failed');
            return false;
        }
    }, []);

    // Reset password
    const resetPassword = useCallback(async (
        token: string,
        newPassword: string,
        confirmPassword: string
    ) => {
        try {
            setError(null);
            await AuthApi.resetPassword({ token, newPassword, confirmPassword });
            return true;
        } catch (err) {
            setError('Password reset failed');
            return false;
        }
    }, []);

    const clearError = useCallback(() => setError(null), []);

    const contextValue = useMemo(() => ({
        user,
        userLoading,
        error,
        login,
        logout,
        requestPasswordReset,
        resetPassword,
        refreshUser: fetchUserData,
        clearError,
    }), [user, userLoading, error, login, logout, requestPasswordReset, resetPassword, fetchUserData, clearError]);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}
```

### Hook useAuth

```typescript
'use client';

import { useContext } from 'react';
import { AuthContext, AuthContextType } from './AuthContext';

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
```

---

## 6. Setup nel Layout Principale

### app/layout.tsx

```tsx
import { AuthProviderWrapper } from '@/components/auth/AuthProviderWrapper';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <AuthProviderWrapper>
                    {children}
                </AuthProviderWrapper>
            </body>
        </html>
    );
}
```

### AuthProviderWrapper (con Redux sync)

```tsx
'use client';

import { AuthProvider, UserData } from 'corebridge';
import { useAppDispatch } from '@/lib/redux/hooks';
import { setUser, clearUser } from '@/lib/redux/slices/userSlice';
import { useCallback, ReactNode } from 'react';

export function AuthProviderWrapper({ children }: { children: ReactNode }) {
    const dispatch = useAppDispatch();

    // Chiamato dopo login riuscito
    const handleLoginSuccess = useCallback((user: UserData) => {
        dispatch(setUser({
            id: user.getId(),
            username: user.getUsername(),
            email: user.getEmail(),
            firstName: user.getGivenName(),
            lastName: user.getFamilyName(),
            profileImage: user.getPicture(),
            phoneNumber: user.getPhone(),
            emailVerified: user.isEmailVerified(),
            phoneVerified: user.isPhoneVerified(),
            lastUpdated: new Date().toISOString(),
        }));
    }, [dispatch]);

    // Chiamato dopo logout
    const handleLogoutSuccess = useCallback(() => {
        dispatch(clearUser());
        // Opzionale: redirect alla home
        window.location.href = '/';
    }, [dispatch]);

    // Chiamato quando i dati utente cambiano
    const handleUserChange = useCallback((user: UserData | null) => {
        if (user) {
            dispatch(setUser({
                id: user.getId(),
                username: user.getUsername(),
                email: user.getEmail(),
                firstName: user.getGivenName(),
                lastName: user.getFamilyName(),
                profileImage: user.getPicture(),
                phoneNumber: user.getPhone(),
                emailVerified: user.isEmailVerified(),
                phoneVerified: user.isPhoneVerified(),
                lastUpdated: new Date().toISOString(),
            }));
        } else {
            dispatch(clearUser());
        }
    }, [dispatch]);

    return (
        <AuthProvider
            onLoginSuccess={handleLoginSuccess}
            onLogoutSuccess={handleLogoutSuccess}
            onUserChange={handleUserChange}
        >
            {children}
        </AuthProvider>
    );
}
```

---

## 7. Utilizzo nei Componenti

### Login Form

```tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function LoginForm() {
    const { login, error, clearError } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        clearError();

        try {
            await login({ email, password });
            // Login riuscito - l'utente verrà reindirizzato o lo stato verrà aggiornato
            window.location.reload(); // Oppure usa router.push('/')
        } catch (err) {
            // L'errore è già gestito nel context
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
            />
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
            />
            {error && <p className="text-red-500">{error}</p>}
            <button type="submit" disabled={isLoading}>
                {isLoading ? 'Loading...' : 'Login'}
            </button>
        </form>
    );
}
```

### Componente Protetto

```tsx
'use client';

import { useAuth } from '@/hooks/useAuth';

export function ProtectedComponent() {
    const { user, userLoading } = useAuth();

    if (userLoading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        return <div>Please login to access this content</div>;
    }

    return (
        <div>
            <h1>Welcome, {user.getUsername() || user.getEmail()}</h1>
            <p>VIP Level: {user.getVipLevelName() || 'Standard'}</p>
            <p>Email verified: {user.isEmailVerified() ? 'Yes' : 'No'}</p>
        </div>
    );
}
```

### Profile Update Form

```tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { ProfileApi } from '@/lib/api/ProfileApi';

export function ProfileForm() {
    const { user, refreshUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: user?.getUsername() || '',
        given_name: user?.getGivenName() || '',
        family_name: user?.getFamilyName() || '',
        phone: user?.getPhone() || '',
        address: user?.getAddress() || '',
        city: user?.getCity() || '',
        postal_code: user?.getPostalCode() || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await ProfileApi.updateMyProfile(formData);
            await refreshUser(); // Aggiorna i dati utente nel context
            alert('Profile updated successfully');
        } catch (err) {
            alert('Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Username"
            />
            <input
                value={formData.given_name}
                onChange={(e) => setFormData({ ...formData, given_name: e.target.value })}
                placeholder="First Name"
            />
            <input
                value={formData.family_name}
                onChange={(e) => setFormData({ ...formData, family_name: e.target.value })}
                placeholder="Last Name"
            />
            {/* ... altri campi ... */}
            <button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Profile'}
            </button>
        </form>
    );
}
```

### Logout Button

```tsx
'use client';

import { useAuth } from '@/hooks/useAuth';

export function LogoutButton() {
    const { logout, user } = useAuth();

    if (!user) return null;

    return (
        <button onClick={logout}>
            Logout
        </button>
    );
}
```

---

## 8. OAuth (Google/Facebook)

### Flow OAuth

1. L'utente clicca "Continue with Google/Facebook"
2. Il frontend redirige all'URL OAuth del backend con parametri opzionali
3. Il backend gestisce l'OAuth e redirige all'app con la sessione impostata
4. L'app ricarica e l'utente risulta autenticato

```tsx
// Redirect per Google OAuth
const handleGoogleLogin = () => {
    const dateOfBirth = '1990-01-01'; // Raccolto dal form
    const username = 'myusername';
    const stateId = 'uuid-dello-stato';
    
    window.location.href = `${AuthApi.getGoogleAuthUrl()}?dateOfBirth=${dateOfBirth}&username=${encodeURIComponent(username)}&stateId=${encodeURIComponent(stateId)}`;
};

// Redirect per Facebook OAuth
const handleFacebookLogin = () => {
    window.location.href = AuthApi.getFacebookAuthUrl();
};
```

---

## 9. Variabili d'Ambiente Richieste

```env
# URL base dell'API backend
NEXT_PUBLIC_API_URL=https://api.tuodominio.com

# Opzionale: per analytics
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

---

## 10. Note Importanti

### Sicurezza

1. **HTTP-only Cookies**: La sessione è gestita tramite cookie HTTP-only impostati dal backend. Il frontend non ha accesso diretto al token di sessione.

2. **CORS**: Il backend deve essere configurato per accettare richieste dal dominio del frontend con `credentials: include`.

3. **CSRF**: Considera l'implementazione di token CSRF per operazioni sensibili.

### Best Practices

1. **Usa sempre i getter**: Non accedere direttamente alle proprietà di `UserData`, usa sempre i metodi getter (`user.getEmail()` invece di `user.email`).

2. **Gestisci gli stati di loading**: Mostra sempre feedback visivo durante le operazioni di autenticazione.

3. **Refresh automatico**: Implementa un meccanismo di refresh automatico dei dati utente quando necessario.

4. **Error handling**: Gestisci sempre gli errori di autenticazione in modo user-friendly.

---

## 11. Checklist Implementazione

- [ ] Configura `APIClient.setBaseUrl()` con l'URL del backend
- [ ] Implementa `AuthApi` con tutti gli endpoint
- [ ] Implementa `ProfileApi` per la gestione profilo
- [ ] Crea la classe `UserData` con tutti i getter
- [ ] Implementa `AuthContext` e `AuthProvider`
- [ ] Crea l'hook `useAuth()`
- [ ] Wrappa l'app con `AuthProvider` nel layout principale
- [ ] Implementa i form di login e registrazione
- [ ] Implementa il form di aggiornamento profilo
- [ ] Testa il flow completo di autenticazione
- [ ] Testa OAuth (se richiesto)
- [ ] Implementa il reset password
