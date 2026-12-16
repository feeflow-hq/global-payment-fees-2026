# Data Provenance, Sources & Methodology

This document records the primary source pages, modeling assumptions, and verification timestamps behind the benchmark tables in `global-payment-fees-2026`.

> **Important:** Payment processor rate cards, card-network interchange rules, and FX spreads change frequently and vary by merchant volume, card type (consumer vs. commercial/premium), and negotiated contracts. Treat every table here as a **point-in-time benchmark snapshot**, not a live binding pricing quote.

---

## 1. Published Rate-Card Datasets vs. Modeled Benchmarks

| Dataset | Type | Baseline Snapshot | Last Rate Patch | Primary Reference Sources |
| :--- | :--- | :--- | :--- | :--- |
| `country-stripe-paypal` | Published regional rate cards | `2026-12-03` | `2026-12-16` (Canada Stripe intl surcharge corrected from `1.0%` to `0.8%`) | Stripe regional pricing pages & PayPal merchant fee schedules (see Section 2) |
| `paypal-global-77` | Published regional schedules | `2026-12-03` | — | PayPal regional commercial transaction fee schedules |
| `mor-creator-freelance-contractor-2026` | Published platform schedules | `2026-12-03` | — | Official pricing pages for Paddle, Polar.sh, Dodo Payments, Lemon Squeezy, Gumroad, Upwork, Fiverr, etc. |
| `marketplace-categories-80` & `marketplace-platforms-25` | Published category referral tiers | `2026-12-03` | — | Amazon Seller Central referral fee schedule, eBay final value fee schedules, Walmart Marketplace referral fee tables |
| `pos-terminals-2026` & `bnpl-merchant-fees-2026` | Published merchant schedules | `2026-12-03` | — | Official pricing pages for Square, SumUp, Zettle, Clover, Klarna, Affirm, Afterpay, etc. |
| `corridors-fx-107` | **Modeled FX benchmark assumptions** | `2026-12-03` | — | Standardized comparative spread assumptions across Wise public fee estimates, typical traditional retail/SWIFT bank FX spreads, and PayPal published cross-border + FX markups. Live FX rates fluctuate continuously. |
| `country-gateway-rankings-109`, `regional-rails-2026`, `accounting-treasury-2026` | Compiled benchmark reference tables | `2026-12-03` | — | Public processor and treasury/FX provider fee pages |

---

## 2. Official Pricing Reference Pages (Key Markets)

### Stripe Regional Pricing
- **United States:** https://stripe.com/pricing
- **Canada:** https://stripe.com/en-ca/pricing (standard online domestic cards `2.9% + CA$0.30`; international card surcharge `+0.8%`; currency conversion `+2%`)
- **United Kingdom:** https://stripe.com/en-gb/pricing
- **Australia:** https://stripe.com/au/pricing
- **European Union (e.g. Germany, France, Netherlands, Ireland):** https://stripe.com/en-de/pricing · https://stripe.com/en-fr/pricing
- **Singapore:** https://stripe.com/en-sg/pricing
- **Japan:** https://stripe.com/jp/pricing
- **India (invite-only):** https://stripe.com/in/pricing
- **Brazil:** https://stripe.com/br/pricing

### PayPal & FX Rails
- **PayPal Merchant Fees (US / Global directory):** https://www.paypal.com/us/business/paypal-business-fees
- **Wise Pricing:** https://wise.com/pricing

### Marketplaces & Merchant of Record Platforms
- **Amazon Seller Central Referral Fees:** https://sell.amazon.com/pricing
- **eBay Selling Fees:** https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees
- **Walmart Marketplace Referral Fees:** https://marketplace.walmart.com/pricing/
- **Paddle Pricing:** https://www.paddle.com/pricing
- **Polar.sh Pricing:** https://polar.sh/
- **Dodo Payments Pricing:** https://dodopayments.com/

---

## 3. Scope & Comparability Caveats

1. **Excluded non-direct Stripe markets:** `country-stripe-paypal` intentionally omits 7 markets where Stripe does not offer general direct domestic merchant onboarding (`ar`, `bd`, `vn`, `ba`, `za`, `ph`, `id`) rather than publishing unverified domestic card rates.
2. **Different service bundles:** Direct comparisons across rails reflect different underlying products — for example, EU/UK domestic card rates reflect regulated interchange caps, Merchant of Record pricing includes global VAT/sales-tax compliance and invoicing, freelance marketplaces include client discovery/escrow, and PayPal cross-border checkout includes card/wallet buyer protection unlike bank-to-bank FX transfer rails.
3. **Privacy & client-side note:** Interactive fee calculators and CSV statement parsing on [feeflowcalculator.com](https://feeflowcalculator.com/) execute in the browser; for details on website infrastructure, analytics, or advertising requests, consult the published [Privacy Policy](https://feeflowcalculator.com/privacy-policy).

---

## 4. Reporting Rate Corrections

Spot a regional rate update or discrepancy? Open an issue or pull request citing the official provider pricing URL and verification date. All PRs are checked automatically by [`.github/workflows/validate.yml`](./.github/workflows/validate.yml) for JSON/CSV parity and rate-bounds integrity.
