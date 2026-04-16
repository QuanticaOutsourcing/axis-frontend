'use client';

import { ReactNode, useEffect } from 'react';
import { RealtimeProvider } from 'corebridge/realtime';
import { useAuth } from '@/lib/auth-context';

interface RealtimeWrapperProps {
  children: ReactNode;
}

export function RealtimeWrapper({ children }: RealtimeWrapperProps) {
  const { userData } = useAuth();
  
  // Get API URL and convert to WebSocket protocol
  // https:// → wss:// (secure), http:// → ws:// (non-secure)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  const wsUrl = apiUrl.replace('https://', 'wss://').replace('http://', 'ws://');
  
  // Get session token from userData
  const sessionToken = userData?.getSessionId() || null;
  const userId = userData?.getId() || null;

  // Debug logging
  useEffect(() => {
    console.log('[RealtimeWrapper] ========== WebSocket Config ==========');
    console.log('[RealtimeWrapper] API URL:', apiUrl);
    console.log('[RealtimeWrapper] WebSocket URL:', wsUrl);
    console.log('[RealtimeWrapper] User ID:', userId);
    console.log('[RealtimeWrapper] Session Token:', sessionToken ? `${sessionToken.substring(0, 20)}...` : 'null');
    console.log('[RealtimeWrapper] Skip Connection:', !userData);
    console.log('[RealtimeWrapper] ===========================================');
  }, [apiUrl, wsUrl, userId, sessionToken, userData]);

  // Log when connection parameters change
  useEffect(() => {
    if (userData) {
      console.log('[RealtimeWrapper] 🔌 Initiating WebSocket connection...');
      console.log('[RealtimeWrapper] → Target:', wsUrl);
      console.log('[RealtimeWrapper] → Transports: [websocket]');
      console.log('[RealtimeWrapper] → With Credentials: true');
    } else {
      console.log('[RealtimeWrapper] ⏸️ WebSocket connection skipped (not authenticated)');
    }
  }, [userData, wsUrl]);

  return (
    <RealtimeProvider 
      baseUrl={wsUrl}
      userId={userId}
      sessionToken={sessionToken}
      options={{ 
        transports: ['websocket'],
        withCredentials: true 
      }}
      skipConnection={!userData} // Skip connection if not authenticated
    >
      {children}
    </RealtimeProvider>
  );
}
