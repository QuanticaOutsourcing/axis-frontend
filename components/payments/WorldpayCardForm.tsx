"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { useWorldpayCheckout } from "@/hooks/useWorldpayCheckout";
import { Loader2, CreditCard, Calendar, Lock } from "lucide-react";

const FORM_ID = "worldpay-card-form";
const PAN_ID = "worldpay-card-pan";
const EXPIRY_ID = "worldpay-card-expiry";
const CVV_ID = "worldpay-card-cvv";

export interface WorldpayCardFormHandle {
  generateSessions: () => Promise<WorldpayCheckoutSessions>;
}

interface WorldpayCardFormProps {
  enabled?: boolean;
  onReady?: () => void;
  onError?: (error: string) => void;
}

function FieldSkeleton() {
  return (
    <div className="absolute inset-0 rounded-md bg-muted/30 animate-pulse pointer-events-none" />
  );
}

export const WorldpayCardForm = forwardRef<
  WorldpayCardFormHandle,
  WorldpayCardFormProps
>(function WorldpayCardForm({ enabled = true, onReady, onError }, ref) {
  const { generateSessions, isReady, isLoading, error } = useWorldpayCheckout({
    formSelector: `#${FORM_ID}`,
    panSelector: `#${PAN_ID}`,
    expirySelector: `#${EXPIRY_ID}`,
    cvvSelector: `#${CVV_ID}`,
    enabled,
  });

  useImperativeHandle(ref, () => ({ generateSessions }), [generateSessions]);

  const readyFiredRef = useRef(false);
  useEffect(() => {
    if (isReady && onReady && !readyFiredRef.current) {
      readyFiredRef.current = true;
      onReady();
    }
  }, [isReady, onReady]);

  useEffect(() => {
    if (error && onError) onError(error);
  }, [error, onError]);

  return (
    <form id={FORM_ID} className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      {/* Card Number */}
      <div>
        <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
          <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />
          Card Number
        </label>
        <div className="relative">
          <div
            id={PAN_ID}
            className="w-full h-10 rounded-md border border-input bg-transparent dark:bg-input/30 transition-colors"
          />
          {isLoading && <FieldSkeleton />}
        </div>
      </div>

      {/* Expiry + CVV */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            Expiry Date
          </label>
          <div className="relative">
            <div
              id={EXPIRY_ID}
              className="w-full h-10 rounded-md border border-input bg-transparent dark:bg-input/30 transition-colors"
            />
            {isLoading && <FieldSkeleton />}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-2 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-muted-foreground" />
            CVC
          </label>
          <div className="relative">
            <div
              id={CVV_ID}
              className="w-full h-10 rounded-md border border-input bg-transparent dark:bg-input/30 transition-colors"
            />
            {isLoading && <FieldSkeleton />}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs text-destructive mt-1">{error}</p>
      )}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground py-2">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Loading secure payment form...
        </div>
      )}
    </form>
  );
});
