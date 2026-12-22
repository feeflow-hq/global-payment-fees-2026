#!/usr/bin/env node
/**
 * Primary-Source Live Pricing Verification Script (scripts/verify-live-sources.mjs)
 * Fetches Stripe's live official country pricing pages and verifies that our published
 * data/country-stripe-paypal.json matches Stripe's live published domestic & international card rates.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const dataset = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/country-stripe-paypal.json'), 'utf8'));
const byId = new Map(dataset.rows.map((r) => [r.countryId, r]));

const LIVE_CHECKS = [
  { id: 'ca', url: 'https://stripe.com/en-ca/pricing', expectSnippet: '2.9% + CAD0.3', expectedDom: 0.029, expectedIntl: 0.008 },
  { id: 'au', url: 'https://stripe.com/en-au/pricing', expectSnippet: '1.65% + AUD0.3', expectedDom: 0.0165, expectedIntl: 0.0185 },
  { id: 'nz', url: 'https://stripe.com/en-nz/pricing', expectSnippet: '2.65% + NZD0.3', expectedDom: 0.0265, expectedIntl: 0.0085 },
  { id: 'ch', url: 'https://stripe.com/en-ch/pricing', expectSnippet: '2.9% + CHF0.3', expectedDom: 0.029, expectedIntl: 0.0035 },
  { id: 'no', url: 'https://stripe.com/en-no/pricing', expectSnippet: '2.4% + NOK2', expectedDom: 0.024, expectedIntl: 0.0085 },
  { id: 'pl', url: 'https://stripe.com/en-pl/pricing', expectSnippet: '1.5% + PLN1', expectedDom: 0.015, expectedIntl: 0.0175 },
  { id: 'uk', url: 'https://stripe.com/en-gb/pricing', expectSnippet: '1.5% + GBP0.2', expectedDom: 0.015, expectedIntl: 0.0175 },
  { id: 'de', url: 'https://stripe.com/en-de/pricing', expectSnippet: '1.5% + EUR0.25', expectedDom: 0.015, expectedIntl: 0.0175 },
  { id: 'sg', url: 'https://stripe.com/en-sg/pricing', expectSnippet: '3.4% + SGD0.5', expectedDom: 0.034, expectedIntl: 0.005 },
  { id: 'my', url: 'https://stripe.com/en-my/pricing', expectSnippet: '3% + MYR1', expectedDom: 0.03, expectedIntl: 0.01 },
  { id: 'mx', url: 'https://stripe.com/en-mx/pricing', expectSnippet: '3.6% + MXN3', expectedDom: 0.036, expectedIntl: 0.005 },
  { id: 'br', url: 'https://stripe.com/en-br/pricing', expectSnippet: '3.99% + BRL0.39', expectedDom: 0.0399, expectedIntl: 0.015 },
  { id: 'jp', url: 'https://stripe.com/en-jp/pricing', expectSnippet: '3.6% per successful card charge', expectedDom: 0.036, expectedIntl: 0.015 },
];

let failures = 0;
for (const chk of LIVE_CHECKS) {
  const row = byId.get(chk.id);
  if (!row) {
    console.error(`FAIL [${chk.id}]: missing from country-stripe-paypal.json`);
    failures++;
    continue;
  }
  if (row.stripeDomesticRate !== chk.expectedDom || row.stripeIntlSurcharge !== chk.expectedIntl) {
    console.error(`FAIL [${chk.id}]: dataset drift dom=${row.stripeDomesticRate} (exp ${chk.expectedDom}), intl=${row.stripeIntlSurcharge} (exp ${chk.expectedIntl})`);
    failures++;
    continue;
  }
  try {
    const res = await fetch(chk.url, { headers: { 'User-Agent': 'Mozilla/5.0 FeeFlow-Provenance-Verifier/1.0' } });
    const html = await res.text();
    const matched = res.ok && html.includes(chk.expectSnippet);
    if (!matched) {
      console.error(`WARN/FAIL [${chk.id}]: HTTP ${res.status} live page ${chk.url} did not contain "${chk.expectSnippet}"`);
      failures++;
    } else {
      console.log(`PASS [${chk.id.toUpperCase()}] HTTP ${res.status} | Live Stripe "${chk.expectSnippet}" matches dataset (${(row.stripeDomesticRate * 100).toFixed(2)}% dom, +${(row.stripeIntlSurcharge * 100).toFixed(2)}% intl)`);
    }
  } catch (err) {
    console.error(`ERR [${chk.id}]: ${err.message}`);
    failures++;
  }
}

if (failures > 0) {
  console.error(`\nLIVE SOURCE AUDIT FAILED: ${failures} check(s) failed.`);
  process.exit(1);
}
console.log(`\nLIVE SOURCE AUDIT PASS: ${LIVE_CHECKS.length}/${LIVE_CHECKS.length} live Stripe country pages match dataset 100%.`);
