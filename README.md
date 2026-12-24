# Global Payment Processing Fees Dataset (2026)

> **Audited benchmark snapshot (Dec 22, 2026 · `v2026.12.4`)** — Every row carries an explicit `officialSourceUrl`, `lastVerified` ISO date, and `rateType` (`published_schedule` vs `illustrative_benchmark`). See [`AUDIT_LOG.md`](./AUDIT_LOG.md) for primary-source corrections and live verification runs.

Machine-readable JSON & CSV open-data repository covering **11 verified Tier-A payment datasets (`708` fee schedules with `100%` per-row official source URLs)** and **2 complete site discovery catalogs (`526` interactive calculators & standalone FinTech tools)** powered by **[FeeFlow](https://feeflowcalculator.com)**.

- **License**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](./LICENSE) — Attribution to **[https://feeflowcalculator.com](https://feeflowcalculator.com)**
- **Manifest**: [`data/manifest.json`](./data/manifest.json) ([jsDelivr CDN](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/manifest.json))
- **Audit Trail & Live Verification**: [`AUDIT_LOG.md`](./AUDIT_LOG.md) · [`scripts/verify-live-sources.mjs`](./scripts/verify-live-sources.mjs)
- **Open-Source Statement Auditor Core (MIT)**: [`auditor/statement-auditor-core.js`](./auditor/statement-auditor-core.js) · [`auditor/test-auditor.mjs`](./auditor/test-auditor.mjs)

---

## 1. Datasets & Site Catalogs (`data/` + `catalog/`)

| Dataset / Catalog | Rows | JSON (CDN) | CSV | Interactive Reference |
| :--- | ---: | :--- | :--- | :--- |
| **FX Corridors (`corridors-fx-107`)** | **107** | [`corridors-fx-107.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/corridors-fx-107.json) | [`csv`](./data/corridors-fx-107.csv) | [EUR→BRL FX](https://feeflowcalculator.com/corridor/eur-to-brl) |
| **Country Stripe & PayPal (`country-stripe-paypal`)** | **43** | [`country-stripe-paypal.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/country-stripe-paypal.json) | [`csv`](./data/country-stripe-paypal.csv) | [Stripe](https://feeflowcalculator.com/stripe) · [Brazil](https://feeflowcalculator.com/br) |
| **Global PayPal Markets (`paypal-global-77`)** | **77** | [`paypal-global-77.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/paypal-global-77.json) | [`csv`](./data/paypal-global-77.csv) | [PayPal](https://feeflowcalculator.com/paypal) |
| **Local Gateway Rankings (`country-gateway-rankings-109`)** | **109** | [`country-gateway-rankings-109.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/country-gateway-rankings-109.json) | [`csv`](./data/country-gateway-rankings-109.csv) | [France](https://feeflowcalculator.com/fr) |
| **Marketplace Categories (`marketplace-categories-80`)** | **80** | [`marketplace-categories-80.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/marketplace-categories-80.json) | [`csv`](./data/marketplace-categories-80.csv) | [Walmart WFS](https://feeflowcalculator.com/wfs-fee-calculator) |
| **Marketplace Platforms (`marketplace-platforms-25`)** | **25** | [`marketplace-platforms-25.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/marketplace-platforms-25.json) | [`csv`](./data/marketplace-platforms-25.csv) | [Shopee](https://feeflowcalculator.com/shopee-fee-calculator) · [Trade Me](https://feeflowcalculator.com/trademe-fee-calculator) |
| **POS Terminals (`pos-terminals-2026`)** | **49** | [`pos-terminals-2026.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/pos-terminals-2026.json) | [`csv`](./data/pos-terminals-2026.csv) | [Square AU](https://feeflowcalculator.com/square/au) · [Clip MX](https://feeflowcalculator.com/clip-pos-fee-calculator) |
| **BNPL Merchant Fees (`bnpl-merchant-fees-2026`)** | **27** | [`bnpl-merchant-fees-2026.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/bnpl-merchant-fees-2026.json) | [`csv`](./data/bnpl-merchant-fees-2026.csv) | [Klarna](https://feeflowcalculator.com/klarna) |
| **Regional Payment Rails (`regional-rails-2026`)** | **121** | [`regional-rails-2026.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/regional-rails-2026.json) | [`csv`](./data/regional-rails-2026.csv) | [Paystack](https://feeflowcalculator.com/paystack) |
| **Accounting & Treasury FX (`accounting-treasury-2026`)** | **53** | [`accounting-treasury-2026.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/accounting-treasury-2026.json) | [`csv`](./data/accounting-treasury-2026.csv) | [FreshBooks](https://feeflowcalculator.com/freshbooks-fee-calculator) · [Wave](https://feeflowcalculator.com/wave) |
| **MoR, Creator, Freelance & EOR (`mor-creator-freelance-contractor-2026`)** | **17** | [`mor-creator-freelance-contractor-2026.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/mor-creator-freelance-contractor-2026.json) | [`csv`](./data/mor-creator-freelance-contractor-2026.csv) | [Upwork](https://feeflowcalculator.com/upwork-fee-calculator) |
| **Catalog: Calculators Index (`all-calculators-index`)** | **409** | [`all-calculators-index.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/catalog/all-calculators-index.json) | [`csv`](./catalog/all-calculators-index.csv) | — |
| **Catalog: Standalone FinTech Tools (`fintech-tools-119`)** | **117** | [`fintech-tools-119.json`](https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/catalog/fintech-tools-119.json) | [`csv`](./catalog/fintech-tools-119.csv) | — |

> **Scope, Provenance & Accuracy Notes:**
> - **100% Per-Row Provenance (`708/708`):** Every Tier-A row includes `officialSourceUrl`, `lastVerified` (`YYYY-MM-DD`), `verificationMethod`, and `rateType`.
> - **`published_schedule` (`601` rows) vs `illustrative_benchmark` (`107` rows):** `corridors-fx-107` is explicitly tagged `rateType: "illustrative_benchmark"` because live interbank FX rates and commercial bank/Wise spreads fluctuate continuously.
> - **`country-stripe-paypal` (`43` markets):** Includes localized `stripe.com/en-{cc}/pricing` URLs, `iso2` codes (`GB` for UK), `stripeOfficialStatus` (`direct_supported` vs `invite_only` for India), and intentionally **excludes 7 non-direct Stripe markets** (`ar`, `bd`, `vn`, `ba`, `za`, `ph`, `id`). Live parity across 13 major Stripe country pages is verified automatically via [`scripts/verify-live-sources.mjs`](./scripts/verify-live-sources.mjs).
> - **`mor-creator-freelance-contractor-2026`:** Incorporates Dec 2026 verified updates: Dodo Payments (`4.0% + $0.40`), Polar.sh tiered pricing (`5.0% + $0.50` Starter / `$20 + 3.8% + $0.40` Pro), and Lemon Squeezy marked `status: "closed_to_new_sellers_nov_2026"`.
> - **Open-Source Privacy Verification:** The client-side Stripe CSV parser used on `/tools/stripe-statement-auditor` is published under MIT license in [`auditor/statement-auditor-core.js`](./auditor/statement-auditor-core.js) with CI zero-network assertions (`auditor/test-auditor.mjs`).

---

## 2. Quick Usage (Zero-Setup CDN API)

### JavaScript (`fetch`)
```js
const res = await fetch("https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/corridors-fx-107.json");
const { rows } = await res.json();
console.log(rows.find((r) => r.slug === "usd-to-eur"));
```

### Python (`pandas`)
```python
import pandas as pd
df = pd.read_csv("https://cdn.jsdelivr.net/gh/feeflow-hq/global-payment-fees-2026@main/data/corridors-fx-107.csv")
print(df[["slug", "bankSpreadPct", "wiseFeePct", "paypalCombinedPct"]].head())
```

---

## 3. Verified Key Findings (Computed Directly From Exported JSON)

| Benchmark | Observed Values | Verified Ratio |
| :--- | :--- | :--- |
| **Stripe Domestic Card Spread (`n=43`)** | Lowest: **EEA / UK / Poland (`1.50%`)** · Highest: **Brazil (`3.99%`)** | **2.66x** spread |
| **PayPal Domestic Card Spread (`n=43`)** | Lowest: **Germany (`2.49%`)** · Highest: **Brazil (`4.79%`)** | **1.92x** spread |
| **Bank SWIFT vs Wise FX (`n=107` corridors)** | Wise avg: **`0.45%`** · Bank SWIFT spread avg: **`3.46%`** | **7.75x** higher FX spread on banks |
| **PayPal Cross-Border vs Wise (`n=107` corridors)** | Wise avg: **`0.45%`** · PayPal combined (fee+FX) avg: **`8.36%`** | **18.74x** higher percentage cost on PayPal |
| **Amazon Category Referral Range (`n=30`)** | Lowest: **Computers & Laptops (`8.0%`)** · Highest: **Device Accessories (`45.0%`)** | **5.63x** spread (`14.50%` avg) |
| **Marketplace Category Averages (`n=80`)** | **Amazon (`14.50%`)** · **Walmart (`12.56%`)** · **eBay (`12.13%`)** | `2.37` percentage point gap |
| **Effective Fee on `$100` (`MoR` vs `Freelance`)** | **MoR (`n=5`)**: `5.96%` · **Creator (`n=7`)**: `8.34%` · **Freelance (`n=3`)**: `15.00%` | Freelance takes **2.52x** MoR fee share |

---

## 4. Featured Free FinTech Tools (Live on [feeflowcalculator.com](https://feeflowcalculator.com))

- **[Private Stripe CSV Statement Auditor](https://feeflowcalculator.com/tools/stripe-statement-auditor)** — 100% client-side CSV audit revealing effective rates, interchange drag, and hidden FX fees.
- **[Roast My Payment Setup](https://feeflowcalculator.com/tools/roast-my-payment-setup)** — Instant stack diagnostic identifying margin bleed and cheaper rail alternatives.
- **[Credit Card Surcharge Compliance Calculator](https://feeflowcalculator.com/tools/credit-card-surcharge-compliance-calculator)** — 50-state legal caps, Visa 3.0% limits, PSD2 & RBA rules.
- **[Payment Outage Financial Loss Simulator](https://feeflowcalculator.com/status/stripe-outage-financial-calculator)** — Model revenue burn and abandoned carts per minute of gateway downtime.
- **[Payout Reconciliation Ledger](https://feeflowcalculator.com/tools/payout-reconciliation-ledger)** — Generate ASC 606 / IFRS double-entry accounting journals and CSV exports.

---

## 5. Developer & Discovery Links

- **Python CLI / Library:** [`feeflow-calc` on PyPI](https://pypi.org/project/feeflow-calc/) (`pip install feeflow-calc`)
- **Machine-Readable Discovery:** [`llms.txt`](https://feeflowcalculator.com/llms.txt) · [`mcp.json`](https://feeflowcalculator.com/mcp.json)
- **Privacy Policy (Layer A / B Separation):** [`feeflowcalculator.com/privacy-policy`](https://feeflowcalculator.com/privacy-policy)
- **Kaggle Dataset Mirror:** [Global Payment, Marketplace, POS & FX Fees (2026)](https://www.kaggle.com/datasets/mihirrana15/global-payment-marketplace-pos-and-fx-fees-2026)
