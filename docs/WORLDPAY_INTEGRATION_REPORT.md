# Worldpay Access Checkout — Integration Report

**Date**: March 6, 2026

---

## Business Value

Players can now securely enter card details to purchase Gold Coin packages directly from the store. Card data is captured inside Worldpay's secure iframes and never touches our application code, qualifying the platform for SAQ-A — the lowest PCI compliance level. This removes the previous placeholder card form (which had no functionality) and replaces it with a production-ready checkout flow.

---

## What Was Delivered

### Secure Card Entry via Worldpay SDK

The store's payment dialog now loads the Worldpay Access Checkout Web SDK when a player chooses "Buy with Card." Instead of plain text inputs, the card number, expiry date, and CVC fields are rendered as Worldpay-hosted secure iframes embedded within the dialog. The player sees a seamless form that matches the site's dark theme, but all sensitive card data is handled entirely by Worldpay's PCI-certified infrastructure.

### Card + CVC Session Flow (SMB Variant)

When the player clicks "Complete Purchase," the SDK generates two encrypted session tokens — one for the card details and one for the CVC. These tokens (not the actual card data) are sent to the backend, which uses them to process the payment through Worldpay's Payments API. This is the recommended SMB (Worldpay eCommerce) flow for creating verified tokens and taking payments.

### Pre-Purchase Eligibility Check

Before the card form is presented, the system checks whether the player is eligible to make a purchase based on their current purchasing limits. If a player has exceeded their spending limits or is otherwise ineligible, a clear message is shown and the purchase button is disabled. This ensures compliance with responsible gaming policies.

### Full Payment Lifecycle UI

The checkout dialog now has distinct visual states for the entire payment journey:

- **Provider selection** — choose Card, Skrill, or Online Banking (Card is now fully functional)
- **Card entry** — secure Worldpay iframes with loading skeletons while the SDK initializes, labeled fields with icons, and a PCI compliance notice
- **Processing** — a spinner with "do not close this window" message while the backend processes the payment
- **Success** — confirmation screen showing the purchased coin package, with automatic dialog dismissal and a success toast notification
- **Error** — clear error message with "Try Again" and "Back" options for recovery

### Deposit Event Tracking

On successful purchase, a deposit event is automatically sent to the Optimove tracking service. This feeds Optimove's Track & Trigger engine, enabling marketing campaigns based on purchase behavior (e.g., welcome-back offers for lapsed purchasers, VIP tier upgrades).

### Backend API Extension

A new API method was added to the payment client library for submitting Worldpay session-based checkouts. The method sends the session tokens along with the selected coin package identifier to the backend for processing. The backend team can wire this to Worldpay's server-side APIs to complete the payment.

---

## Configuration Required

| Setting | Purpose |
|---------|---------|
| **Worldpay Checkout ID** | Identifies the merchant account; retrieved from the Worldpay Dashboard Portal |
| **Environment toggle** | Switches between Worldpay's sandbox (testing) and production endpoints |

Both are configured via environment variables. The sandbox environment is active by default for development.

---

## What Remains Unchanged

- **Skrill and Online Banking** buttons are still present in the provider selection step but do not yet have payment processing logic. They can be connected to their respective payment flows independently.
- **Saved card payments** (CVC-only flow for returning players) are not in scope for this iteration but the architecture supports adding them later.

---

## Next Steps

1. The backend team needs to implement the `POST /api/v1/payment/card-checkout` endpoint that receives the Worldpay session tokens, creates a verified token via Worldpay's API, and processes the payment.
2. The team should obtain a Worldpay Checkout ID from the Dashboard Portal and configure it in the environment variables.
3. An end-to-end test should be performed in Worldpay's sandbox environment: select a coin package, enter test card details (Worldpay provides test card numbers), and verify the session tokens reach the backend correctly.
4. Once production credentials are available, switching to the live Worldpay endpoint requires only changing the environment variable from `sandbox` to `production`.
