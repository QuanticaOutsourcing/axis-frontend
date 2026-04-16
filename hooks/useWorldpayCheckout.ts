"use client";

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";

const SANDBOX_URL =
  "https://try.access.worldpay.com/access-checkout/v2/checkout.js";
const PRODUCTION_URL =
  "https://access.worldpay.com/access-checkout/v2/checkout.js";

function getScriptUrl(): string {
  const env = process.env.NEXT_PUBLIC_WORLDPAY_ENV ?? "sandbox";
  return env === "production" ? PRODUCTION_URL : SANDBOX_URL;
}

interface UseWorldpayCheckoutOptions {
  formSelector: string;
  panSelector: string;
  expirySelector: string;
  cvvSelector: string;
  styles?: WorldpayCheckoutStyles;
  enabled?: boolean;
}

interface UseWorldpayCheckoutReturn {
  generateSessions: () => Promise<WorldpayCheckoutSessions>;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useWorldpayCheckout({
  formSelector,
  panSelector,
  expirySelector,
  cvvSelector,
  styles,
  enabled = true,
}: UseWorldpayCheckoutOptions): UseWorldpayCheckoutReturn {
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const checkoutRef = useRef<WorldpayCheckoutInstance | null>(null);
  const scriptLoadedRef = useRef(false);
  const initAttemptedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const url = getScriptUrl();
    const existing = document.querySelector(`script[src="${url}"]`);
    if (existing) {
      scriptLoadedRef.current = true;
      return;
    }

    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.onload = () => {
      scriptLoadedRef.current = true;
    };
    script.onerror = () => {
      setError("Failed to load Worldpay checkout script");
      setIsLoading(false);
    };
    document.head.appendChild(script);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || initAttemptedRef.current) return;

    const checkoutId = process.env.NEXT_PUBLIC_WORLDPAY_CHECKOUT_ID;
    if (!checkoutId) {
      setError("Missing NEXT_PUBLIC_WORLDPAY_CHECKOUT_ID");
      setIsLoading(false);
      return;
    }

    const tryInit = () => {
      if (!scriptLoadedRef.current || !window.Worldpay) return false;

      const form = document.querySelector(formSelector);
      const pan = document.querySelector(panSelector);
      const expiry = document.querySelector(expirySelector);
      const cvv = document.querySelector(cvvSelector);
      if (!form || !pan || !expiry || !cvv) return false;

      initAttemptedRef.current = true;

      const defaultStyles: WorldpayCheckoutStyles = {
        input: {
          color: "hsl(0 0% 98%)",
          "font-family": "Inter, system-ui, sans-serif",
          "font-size": "14px",
          "font-weight": "400",
        },
        "input.is-valid": {
          color: "hsl(142.1 76.2% 36.3%)",
        },
        "input.is-invalid": {
          color: "hsl(0 84.2% 60.2%)",
        },
        "input.is-onfocus": {
          color: "hsl(0 0% 98%)",
        },
      };

      window.Worldpay!.checkout.init(
        {
          id: checkoutId,
          form: formSelector,
          fields: {
            pan: { selector: panSelector },
            expiry: { selector: expirySelector },
            cvv: { selector: cvvSelector },
          },
          styles: styles ?? defaultStyles,
          enablePanFormatting: true,
        },
        (err, checkout) => {
          if (err) {
            setError(err.message || "Worldpay initialization failed");
            setIsLoading(false);
            return;
          }
          checkoutRef.current = checkout;
          setIsReady(true);
          setIsLoading(false);
        }
      );

      return true;
    };

    if (tryInit()) return;

    const interval = setInterval(() => {
      if (tryInit()) clearInterval(interval);
    }, 200);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      if (!initAttemptedRef.current) {
        setError("Worldpay checkout initialization timed out");
        setIsLoading(false);
      }
    }, 15_000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [enabled, formSelector, panSelector, expirySelector, cvvSelector, styles]);

  useLayoutEffect(() => {
    return () => {
      if (checkoutRef.current) {
        try {
          checkoutRef.current.remove();
        } catch {
          // SDK already cleaned up
        }
        checkoutRef.current = null;
      }
      initAttemptedRef.current = false;
    };
  }, []);

  const generateSessions = useCallback((): Promise<WorldpayCheckoutSessions> => {
    return new Promise((resolve, reject) => {
      if (!checkoutRef.current) {
        reject(new Error("Worldpay checkout is not initialized"));
        return;
      }

      checkoutRef.current.generateSessionState((err, sessions) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(sessions);
      });
    });
  }, []);

  return { generateSessions, isReady, isLoading, error };
}
