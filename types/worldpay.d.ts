interface WorldpayCheckoutSessions {
  card: string;
  cvc: string;
}

interface WorldpayCheckoutInstance {
  generateSessionState(
    callback: (error: Error | null, sessions: WorldpayCheckoutSessions) => void
  ): void;
  remove(): void;
}

interface WorldpayFieldSelector {
  selector: string;
}

interface WorldpayCheckoutStyles {
  [selector: string]: Record<string, string>;
}

interface WorldpayCheckoutConfig {
  id: string;
  form: string;
  fields: {
    pan: WorldpayFieldSelector;
    expiry: WorldpayFieldSelector;
    cvv: WorldpayFieldSelector;
  };
  styles?: WorldpayCheckoutStyles;
  enablePanFormatting?: boolean;
}

interface WorldpayCheckout {
  init(
    config: WorldpayCheckoutConfig,
    callback: (error: Error | null, checkout: WorldpayCheckoutInstance) => void
  ): void;
  remove(): void;
}

interface Worldpay {
  checkout: WorldpayCheckout;
}

interface Window {
  Worldpay?: Worldpay;
}
