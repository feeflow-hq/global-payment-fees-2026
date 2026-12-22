# FeeFlow Open Data — Public Rate Audit & Provenance Log

This log records primary-source verification audits, rate corrections, and transparency upgrades applied to **FeeFlow** (`feeflowcalculator.com`) and the **`feeflow-hq/global-payment-fees-2026`** open-data repository.

---

## 2026-12-22 — Comprehensive Primary-Source Audit (`v2026.12.2`)

Triggered by independent maintainer review feedback (`awelist/awesome-payments #63`). We audited live official pricing schedules across Stripe's localized country endpoints, resolved all missing source URLs across all 708 canonical rows, separated published schedules from modeled FX benchmarks, open-sourced the Statement Auditor parsing core, and clarified our Privacy Policy layer separation.

### 1. Verified Stripe Country Rate Corrections (10 Markets Audited Live Against `stripe.com/en-{cc}/pricing`)

| Country | Field | Previous Value | Corrected Value (Verified Live) | Primary Official Source |
| :--- | :--- | :--- | :--- | :--- |
| **Canada (`CA`)** | International card surcharge | `+1.00%` | **`+0.80%`** | https://stripe.com/en-ca/pricing |
| **Australia (`AU`)** | Domestic card / Intl surcharge | `1.75%` / `+1.75%` | **`1.65%`** (`AU-mkt_0211`) / **`+1.85%`** (`3.5%` total, `AU-mkt_0439`) | https://stripe.com/en-au/pricing |
| **New Zealand (`NZ`)** | Domestic card / Intl surcharge | `2.90%` / `+1.50%` | **`2.65%`** (`NZ-mkt_0211`) / **`+0.85%`** (`3.5%` total, `NZ-mkt_0203`) | https://stripe.com/en-nz/pricing |
| **Switzerland (`CH`)** | Domestic card / Intl surcharge / TWINT | `1.50%` / `+1.40%` / `1.30%` | **`2.90%`** (`CH-mkt_0089`) / **`+0.35%`** (`3.25%` total, `CH-mkt_0203`) / **`1.90%`** (`CH-mkt_0287`) | https://stripe.com/en-ch/pricing |
| **Norway (`NO`)** | International card surcharge | `+1.50%` | **`+0.85%`** (`3.25%` total for UK/intl, `NO-mkt_0203`) | https://stripe.com/en-no/pricing |
| **Poland (`PL`)** | Domestic EEA card rate | `1.40% + PLN 1.00` | **`1.50% + PLN 1.00`** (`PL-mkt_0204`) | https://stripe.com/en-pl/pricing |
| **India (`IN`)** | Domestic/Intl fixed fee | `₹3.00` fixed | **`₹0.00`** (`2.0%` domestic `IN-mkt_0216` / `3.0%` outside India `IN-mkt_0215`) | https://stripe.com/en-in/pricing |
| **Singapore (`SG`)** | International card surcharge | `+1.50%` | **`+0.50%`** (`3.9% + S$0.50` total) | https://stripe.com/en-sg/pricing |
| **Malaysia (`MY`)** | International card surcharge | `+1.50%` | **`+1.00%`** (`4.0% + RM1.00` total) | https://stripe.com/en-my/pricing |
| **Mexico (`MX`)** | International card surcharge | `+1.50%` | **`+0.50%`** (`4.1% + MX$3.00` total) | https://stripe.com/en-mx/pricing |

### 2. Per-Row Provenance & Zero-Null Source Coverage (`708/708 = 100%`)
- Resolved all **93 previously null `officialSourceUrl`** entries across regional rails, local gateway rankings, marketplace platforms, and creator platforms.
- Replaced generic `https://stripe.com/pricing` links with localized official country pricing URLs (`https://stripe.com/en-{cc}/pricing`) across all 43 Stripe markets.
- Added 4 mandatory per-row provenance fields across every JSON & CSV dataset (`708` rows):
  - `officialSourceUrl`: Direct `https://` primary provider URL.
  - `rateType`: Explicitly distinguishes **`published_schedule`** (`601` rows) from **`illustrative_benchmark`** (`107` dynamic FX corridor rows in `corridors-fx-107`, where live interbank and provider FX spreads fluctuate continuously).
  - `verificationMethod`: `official_pricing_page` vs `modeled_fx_benchmark`.
  - `lastVerified`: Per-row ISO verification date (`2026-12-22`).

### 3. Live Provider Pricing Verification CI (`scripts/verify-live-sources.mjs`)
- Added `scripts/verify-live-sources.mjs` and wired it into GitHub Actions (`.github/workflows/validate.yml`) to verify live official Stripe pricing pages match published dataset rates on schedule and on-demand (in addition to strict JSON/CSV schema and provenance CI enforcement on every push/PR).

### 4. Independently Auditable Statement Auditor & Privacy Policy Layer Separation
- Open-sourced the pure-JS Stripe Statement Auditor parsing and forensic math core under MIT license at [`auditor/statement-auditor-core.js`](./auditor/statement-auditor-core.js) (mirrored at `https://feeflowcalculator.com/open-source/statement-auditor-core.js`), paired with automated zero-network-API verification in [`auditor/test-auditor.mjs`](./auditor/test-auditor.mjs).
- Updated `https://feeflowcalculator.com/privacy-policy` to eliminate any ambiguity between **Layer A (100% browser-local financial calculator math and CSV statement parsing)** and **Layer B (standard Cloudflare edge routing logs, Cloudflare Web Analytics, and consent-gated Google AdSense advertising cookies)**.

### 5. Non-Stripe Provider Live Audit & Sitewide Official-Source Enforcement (`v2026.12.3`)
- Audited live official pricing pages for **Square (US, CA, AU, UK)**, **Gumroad**, **Mollie (NL)**, **Wave**, **QuickBooks US**, **Lemon Squeezy**, **Paddle**, **Razorpay**, and **SumUp UK**.
- Corrected **5 verified discrepancies**:

| Provider & Market | Field | Previous Value | Corrected Value (Verified Live) | Primary Official Source |
| :--- | :--- | :--- | :--- | :--- |
| **Square US** | In-person fixed fee | `2.6% + $0.10` | **`2.6% + $0.15`** | https://squareup.com/us/en/payments/our-fees |
| **Square Canada** | In-person credit / Interac / Online | `2.65%` / none / `2.9% + C$0.30` | **`2.50%`** credit / **`0.75% + C$0.07`** Interac / **`2.80% + C$0.30`** online | https://squareup.com/ca/en/payments/our-fees |
| **Square Australia** | In-person rate | `1.90%` | **`1.60%`** | https://squareup.com/au/en/payments/our-fees |
| **Gumroad** | Direct sale fee | `10% + 2.9% + $0.30` | **`10% + $0.50`** inclusive (MoR direct) | https://gumroad.com/pricing |
| **Mollie Netherlands** | EEA consumer card rate (`gatewayRankings`) | `1.20% + €0.25` | **`1.80% + €0.25`** (synced with `mollie-countries.ts`) | https://www.mollie.com/pricing |

- Eliminated all **406 generic `bis.org/cpmi/` fallback source links** across `feeflowcalculator.com` (`986` pages -> **`0` BIS fallbacks**, enforced by CI Guard #13 in `scripts/verify-build.mjs`).
