'use client';

import { createContext, useContext, useEffect, useState, useCallback, useMemo, ReactNode } from 'react';
import { 
  AuthProvider as CoreBridgeAuthProvider, 
  useAuth as useCoreAuth,
  UserData,
  AuthApi,
  ProfileApi,
  APIClient
} from 'corebridge';
import { clearAllLobbyCache } from '@/lib/lobby-prefetch';
import { optimoveTracking } from '@/lib/services/optimove-tracking';

// Initialize APIClient with base URL
if (typeof window !== 'undefined') {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  APIClient.setBaseUrl(apiUrl);
}

// Backwards compatible User type for existing components
export interface User {
  id: string | number;
  email: string | null;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  isVerified: boolean;
  createdAt?: string;
  lastLogin?: string;
  // Extended profile fields for verification
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  dateOfBirth?: string | null;
  sex?: string | null;
  notifications?: {
    email: boolean;
    push: boolean;
    sms: boolean;
    calls: boolean;
  };
}

// Extended AuthContextType with backwards compatibility
export interface AuthContextType {
  // User data
  user: User | null;
  userData: UserData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  // Auth methods
  login: (email: string, password: string) => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    username: string;
    firstName: string;
    lastName: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  
  // Profile methods
  updateProfile: (data: any) => Promise<void>;
  changePassword: (data: { currentPassword: string; newPassword: string }) => Promise<void>;
  updateNotificationPreferences: (data: { email: boolean; push: boolean; sms: boolean; calls: boolean }) => Promise<void>;
  
  // Utility methods
  refreshUser: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (token: string, newPassword: string, confirmPassword: string) => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  onLoginSuccess?: (user: UserData) => void;
  onLogoutSuccess?: () => void;
  onUserChange?: (user: UserData | null) => void;
}

// Convert UserData to backwards compatible User object
function userDataToUser(userData: UserData): User {
  const dateOfBirth = userData.getDateOfBirth()
  // Handle dateOfBirth which could be Date, string, or null
  let dateOfBirthStr: string | null = null
  if (dateOfBirth) {
    if (dateOfBirth instanceof Date) {
      dateOfBirthStr = dateOfBirth.toISOString()
    } else if (typeof dateOfBirth === 'string') {
      dateOfBirthStr = dateOfBirth
    }
  }
  
  return {
    id: userData.getId(),
    email: userData.getEmail(),
    username: userData.getUsername(),
    firstName: userData.getGivenName(),
    lastName: userData.getFamilyName(),
    // isVerified should be true ONLY if BOTH kyc AND phone_verified are true
    isVerified: userData.isKyc() === true && userData.isPhoneVerified() === true,
    // Extended profile fields
    phone: userData.getPhone(),
    address: userData.getAddress(),
    city: userData.getCity(),
    state: userData.getState(),
    postalCode: userData.getPostalCode(),
    dateOfBirth: dateOfBirthStr,
    sex: userData.getSex(),
  };
}

// Inner component that uses CoreBridge's useAuth
function AuthProviderInner({ 
  children, 
  onLoginSuccess, 
  onLogoutSuccess, 
  onUserChange 
}: AuthProviderProps) {
  const coreAuth = useCoreAuth();
  const [registerError, setRegisterError] = useState<string | null>(null);

  // Backwards compatible user object
  const user = useMemo(() => coreAuth.user ? userDataToUser(coreAuth.user) : null, [coreAuth.user]);
  const isAuthenticated = !!coreAuth.user;

  // Login wrapper
  const login = useCallback(async (email: string, password: string) => {
    await coreAuth.login({ email, password });
    if (coreAuth.user) {
      optimoveTracking.setUserId(coreAuth.user.getId());
      optimoveTracking.trackLogin(coreAuth.user.getId());
      if (onLoginSuccess) onLoginSuccess(coreAuth.user);
    }
  }, [coreAuth, onLoginSuccess]);

  // Register wrapper - CoreBridge AuthApi doesn't expose register in useAuth, so we call it directly
  const register = useCallback(async (registerData: {
    email: string;
    password: string;
    username: string;
    firstName: string;
    lastName: string;
  }) => {
    try {
      setRegisterError(null);
      const response = await AuthApi.register({
        email: registerData.email,
        password: registerData.password,
        username: registerData.username,
        given_name: registerData.firstName,
        family_name: registerData.lastName,
        date_of_birth: '1990-01-01', // Default, should be collected from user
        state_uuid: '', // Default, should be collected from user
      });

      // Check for error response
      if ('error' in response && 'message' in response) {
        throw new Error((response as any).message);
      }

      // Refresh user data after registration
      await coreAuth.refreshUser();
      
      if (coreAuth.user) {
        optimoveTracking.setUserId(coreAuth.user.getId());
        optimoveTracking.trackRegistration(coreAuth.user.getId());
        if (onLoginSuccess) onLoginSuccess(coreAuth.user);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Registration failed';
      setRegisterError(errorMessage);
      throw err;
    }
  }, [coreAuth, onLoginSuccess]);

  // Logout wrapper
  const logout = useCallback(async () => {
    optimoveTracking.trackLogout();
    optimoveTracking.setUserId(null);
    await coreAuth.logout();
    clearAllLobbyCache();
    if (onLogoutSuccess) {
      onLogoutSuccess();
    }
  }, [coreAuth, onLogoutSuccess]);

  // Update profile wrapper
  const updateProfile = useCallback(async (data: any) => {
    await ProfileApi.updateMyProfile(data);
    await coreAuth.refreshUser();
  }, [coreAuth]);

  // Change password wrapper
  const changePassword = useCallback(async (data: { currentPassword: string; newPassword: string }) => {
    await AuthApi.changePassword({
      oldPassword: data.currentPassword,
      newPassword: data.newPassword,
      confirmPassword: data.newPassword,
    });
  }, []);

  // Update notification preferences
  const updateNotificationPreferences = useCallback(async (data: { email: boolean; push: boolean; sms: boolean; calls: boolean }) => {
    // This would need to call a specific endpoint for notifications
    await ProfileApi.updateMyProfile({} as any);
    await coreAuth.refreshUser();
  }, [coreAuth]);

  // Sync tracking userId when user state changes
  useEffect(() => {
    optimoveTracking.setUserId(coreAuth.user ? coreAuth.user.getId() : null);
  }, [coreAuth.user]);

  // Notify on user change
  useEffect(() => {
    if (onUserChange) {
      onUserChange(coreAuth.user);
    }
  }, [coreAuth.user, onUserChange]);

  const contextValue = useMemo(() => ({
    user,
    userData: coreAuth.user,
    isLoading: coreAuth.userLoading,
    isAuthenticated,
    error: coreAuth.error || registerError,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    updateNotificationPreferences,
    refreshUser: coreAuth.refreshUser,
    requestPasswordReset: coreAuth.requestPasswordReset,
    resetPassword: coreAuth.resetPassword,
    clearError: coreAuth.clearError,
  }), [
    user,
    coreAuth.user,
    coreAuth.userLoading,
    coreAuth.error,
    coreAuth.refreshUser,
    coreAuth.requestPasswordReset,
    coreAuth.resetPassword,
    coreAuth.clearError,
    isAuthenticated,
    registerError,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    updateNotificationPreferences,
  ]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Main AuthProvider that wraps CoreBridge's AuthProvider
export function AuthProvider({ 
  children, 
  onLoginSuccess, 
  onLogoutSuccess, 
  onUserChange 
}: AuthProviderProps) {
  return (
    <CoreBridgeAuthProvider 
      onLoginSuccess={onLoginSuccess}
      onLogoutSuccess={onLogoutSuccess}
      onUserChange={onUserChange}
    >
      <AuthProviderInner 
        onLoginSuccess={onLoginSuccess}
        onLogoutSuccess={onLogoutSuccess}
        onUserChange={onUserChange}
      >
        {children}
      </AuthProviderInner>
    </CoreBridgeAuthProvider>
  );
}

// useAuth hook that provides extended context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Re-export CoreBridge types and utilities for convenience
export { UserData, AuthApi, ProfileApi, APIClient } from 'corebridge';
