# Development Report — March 6, 2026

## Overview

Three platform-wide integrations were delivered on the Cool Casino frontend, strengthening operational visibility, marketing automation, and payment processing capabilities.

---

## 1. Error Monitoring & Observability — Sentry

### Business Value

Production errors, performance bottlenecks, and user-impacting issues are now captured automatically and surfaced in real time on the Sentry dashboard. Session Replay allows the team to watch exactly what a player experienced before and during an error, drastically reducing investigation time.

### What Was Delivered

- **Full error capture** across all environments: browser, server-side rendering, and edge (middleware). Every unhandled exception — whether in a React component, a server action, or the CDN edge — is now reported with full stack traces and local variable context.
- **Performance tracing** for server requests and client-side navigation. Slow pages and API calls are automatically instrumented, providing latency breakdowns without manual code.
- **Session Replay** records 10% of all player sessions and 100% of sessions that encounter errors, enabling visual debugging of player-reported issues.
- **Structured logging** is enabled so future log statements can be correlated directly with error events and performance traces.
- **Source map uploads** are configured for every production build, ensuring stack traces display readable code instead of minified bundles.
- **Ad-blocker bypass** via a proxy tunnel route, so error and performance data is reliably delivered even when players use browser ad-blockers.

### Next Steps

The team needs to create a Sentry project, generate a DSN, and set the required environment variables (`SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`) in both local and production environments. Once configured, errors will begin appearing in the Sentry dashboard immediately.

---

## 2. Optimove Marketing Platform — Frontend Integration

### Business Value

The frontend now supports all five Optimove campaign flows, enabling the marketing team to run pre-scheduled campaigns, trigger real-time personalized offers based on player behavior, grant bonuses through the promo system, verify eligibility before campaign execution, and push real-time bonus offers — all without further frontend development.

### What Was Delivered

#### Dynamic Promotions (replacing static content)

The promotions page previously displayed hardcoded promotional content. It now fetches live data from the backend promotions API. Promotions are created and managed through the admin panel / Optimove, and the frontend reflects changes in real time. Authenticated players see a personalized "My Promotions" section showing promotions assigned to them, with status indicators (new, accepted, redeemed, expired).

#### Player Event Tracking

A centralized tracking service was built to feed Optimove's Track & Trigger engine. The following player events are now reported to the backend automatically:

- **Page views** — every route navigation
- **Game launches** — when a player opens a slot, table game, or arcade game
- **Login and registration** — immediately after successful authentication
- **Logout** — on session end

The service batches events for efficiency and is extensible for additional custom events (e.g., deposits, purchases) as needed.

#### Real-Time Campaign Delivery

The existing WebSocket connection (used for wallet updates and notifications) was extended to handle three new event types from the backend:

- **Promotion granted** — when Optimove triggers a bonus for a specific player, a toast notification appears immediately and the promotion is added to their "My Promotions" list.
- **Promotion updated** — status changes (e.g., expiry, activation) are reflected live without page refresh.
- **Campaign delivered** — when a real-time marketing message is pushed, a branded floating banner appears with campaign content and a call-to-action button.

#### Eligibility & Redemption

Each promotion detail page now shows:

- **Eligibility status** — the system checks in real time whether the current player qualifies for the promotion (supporting the Conditional Execution flow).
- **Action buttons** — players can claim, accept, or redeem promotions directly from the detail page. These actions call the backend APIs and provide immediate feedback.

#### Enhanced Promotion Cards

Promotion cards throughout the site now display:

- Status badges (New, Accepted, Redeemed, Expired)
- Promotion type indicators (Bonus, Mission, Coin Package, VIP)
- Countdown timers for time-limited campaigns
- Prize value summaries (Gold Coins, Sweepstakes Coins)

### Optimove Flow Coverage

| Flow | Capability |
|------|-----------|
| **Pre-scheduled Campaigns** | Promotions appear on the site as soon as they are published through the backend. Cards show status, type, countdown, and prize info. |
| **Real-time Campaigns (Track & Trigger)** | Player behavior events are tracked and forwarded to Optimove. When Optimove triggers a campaign, the message is delivered instantly via WebSocket and displayed as a floating banner. |
| **Bonus Granting (Scheduled)** | Players see eligibility status and can claim/accept/redeem bonuses. "My Promotions" shows all granted promotions with their current state. |
| **Conditional Execution** | Before a campaign runs, the frontend can verify player eligibility via the API and display the result on the promotion page. |
| **Bonus Granting (Real-time)** | When the backend grants a real-time bonus via Optimove, the player sees an instant toast notification and the promotion appears in their list without refresh. |

### Next Steps

- The backend team should confirm that the `optimove/events` endpoint accepts the tracking payload format used by the frontend service.
- The backend WebSocket server should emit `promotion_granted`, `promotion_updated`, and `campaign_delivered` message types matching the structure the frontend expects.
- An end-to-end test should be run by triggering a campaign in Optimove and verifying the complete flow from event tracking through campaign delivery on the player's screen.

---

---

## 3. Payment Processing — Worldpay Access Checkout Web SDK

### Business Value

Players can now securely enter card details to purchase Gold Coin packages directly from the store. Card data is captured inside Worldpay's secure iframes and never touches our application code, qualifying the platform for SAQ-A — the lowest PCI compliance level. This removes the previous placeholder card form (which had no functionality) and replaces it with a production-ready checkout flow.

### What Was Delivered

#### Secure Card Entry via Worldpay SDK

The store's payment dialog now loads the Worldpay Access Checkout Web SDK when a player chooses "Buy with Card." Instead of plain text inputs, the card number, expiry date, and CVC fields are rendered as Worldpay-hosted secure iframes embedded within the dialog. The player sees a seamless form that matches the site's dark theme, but all sensitive card data is handled entirely by Worldpay's PCI-certified infrastructure.

#### Card + CVC Session Flow (SMB Variant)

When the player clicks "Complete Purchase," the SDK generates two encrypted session tokens — one for the card details and one for the CVC. These tokens (not the actual card data) are sent to the backend, which uses them to process the payment through Worldpay's Payments API. This is the recommended SMB (Worldpay eCommerce) flow for creating verified tokens and taking payments.

#### Pre-Purchase Eligibility Check

Before the card form is presented, the system checks whether the player is eligible to make a purchase based on their current purchasing limits. If a player has exceeded their spending limits or is otherwise ineligible, a clear message is shown and the purchase button is disabled. This ensures compliance with responsible gaming policies.

#### Full Payment Lifecycle UI

The checkout dialog now has distinct visual states for the entire payment journey:

- **Provider selection** — choose Card, Skrill, or Online Banking (Card is now fully functional)
- **Card entry** — secure Worldpay iframes with loading skeletons while the SDK initializes, labeled fields with icons, and a PCI compliance notice
- **Processing** — a spinner with "do not close this window" message while the backend processes the payment
- **Success** — confirmation screen showing the purchased coin package, with automatic dialog dismissal and a success toast notification
- **Error** — clear error message with "Try Again" and "Back" options for recovery

#### Deposit Event Tracking

On successful purchase, a deposit event is automatically sent to the Optimove tracking service (delivered in the earlier session). This feeds Optimove's Track & Trigger engine, enabling marketing campaigns based on purchase behavior (e.g., welcome-back offers for lapsed purchasers, VIP tier upgrades).

#### Backend API Extension

A new API method was added to the payment client library for submitting Worldpay session-based checkouts. The method sends the session tokens along with the selected coin package identifier to the backend for processing. The backend team can wire this to Worldpay's server-side APIs to complete the payment.

### Configuration Required

| Setting | Purpose |
|---------|---------|
| **Worldpay Checkout ID** | Identifies the merchant account; retrieved from the Worldpay Dashboard Portal |
| **Environment toggle** | Switches between Worldpay's sandbox (testing) and production endpoints |

Both are configured via environment variables. The sandbox environment is active by default for development.

### What Remains Unchanged

- **Skrill and Online Banking** buttons are still present in the provider selection step but do not yet have payment processing logic. They can be connected to their respective payment flows independently.
- **Saved card payments** (CVC-only flow for returning players) are not in scope for this iteration but the architecture supports adding them later.

### Next Steps

- The backend team needs to implement the `POST /api/v1/payment/card-checkout` endpoint that receives the Worldpay session tokens, creates a verified token via Worldpay's API, and processes the payment.
- The team should obtain a Worldpay Checkout ID from the Dashboard Portal and configure it in the environment variables.
- An end-to-end test should be performed in Worldpay's sandbox environment: select a coin package, enter test card details (Worldpay provides test card numbers), and verify the session tokens reach the backend correctly.
- Once production credentials are available, switching to the live Worldpay endpoint requires only changing the environment variable from `sandbox` to `production`.

---

## Build & Stability

The project builds successfully. All three integrations are fully wired into the application provider tree and activate automatically. No regressions were introduced — pre-existing build warnings (backend connectivity during static generation) remain unchanged and are unrelated to this work.
