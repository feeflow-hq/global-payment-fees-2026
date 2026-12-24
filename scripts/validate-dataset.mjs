#!/usr/bin/env node
/**
 * Comprehensive Dataset, Provenance & Deep-Link Integrity Validator
 * Runs locally and in GitHub Actions (.github/workflows/validate.yml).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'data/manifest.json'), 'utf8'));
if (!Array.isArray(manifest.artifacts) || manifest.artifacts.length !== 13) {
  throw new Error(`Expected 13 artifacts in manifest.json, got ${manifest.artifacts?.length}`);
}

// Optional sibling sitemap cross-check when running alongside ../fee-estimator
const siblingSitemapPath = path.resolve(repoRoot, '../fee-estimator/dist/sitemap-0.xml');
const sitemapUrls = fs.existsSync(siblingSitemapPath)
  ? new Set(
      [...fs.readFileSync(siblingSitemapPath, 'utf8').matchAll(/<loc>(https:\/\/feeflowcalculator\.com[^<]*)<\/loc>/g)]
        .map((m) => m[1].replace(/\/$/, ''))
    )
  : null;

const LEGACY_REDIRECTED_PATHS = new Set(['/xero', '/quickbooks', '/wave-fee-calculator']);
const numericRateKey = /(Rate|Pct|Spread|Fee|Threshold|exchangeRate|defaultAmount|typicalPrice)/i;
const stringOrNullable = /^(rateSummary|feeNote|tierThresholdUsd|rateAboveTierPct|feeCapLocal|capLocal|rateType)$/;
const isoDateRx = /^\d{4}-\d{2}-\d{2}$/;

let totalTierARows = 0;
let totalCatalogRows = 0;
let checkedLinks = 0;

function assertCanonicalDeepLink(link, contextLabel) {
  if (typeof link !== 'string' || link.trim() !== link) {
    throw new Error(`${contextLabel} malformed or whitespace-padded URL: ${JSON.stringify(link)}`);
  }
  if (!link.startsWith('https://feeflowcalculator.com/')) {
    throw new Error(`${contextLabel} invalid URL prefix: ${link}`);
  }
  const parsed = new URL(link);
  if (parsed.origin !== 'https://feeflowcalculator.com') {
    throw new Error(`${contextLabel} invalid origin: ${link}`);
  }
  if (parsed.search || parsed.hash) {
    throw new Error(`${contextLabel} unexpected query/hash in canonical URL: ${link}`);
  }
  if (/[A-Z]/.test(parsed.pathname)) {
    throw new Error(`${contextLabel} uppercase path in URL: ${link}`);
  }
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
    throw new Error(`${contextLabel} trailing slash in URL: ${link}`);
  }
  if (parsed.pathname.includes('//')) {
    throw new Error(`${contextLabel} duplicate slash in URL: ${link}`);
  }
  if (LEGACY_REDIRECTED_PATHS.has(parsed.pathname)) {
    throw new Error(`${contextLabel} points to legacy redirected slug: ${link}`);
  }
  const STATIC_MACHINE_ENDPOINTS = new Set(['/llms.txt', '/llms-full.txt', '/mcp.json', '/api/rates-2026.json', '/api/openapi.json']);
  if (sitemapUrls && !sitemapUrls.has(link) && !STATIC_MACHINE_ENDPOINTS.has(parsed.pathname)) {
    throw new Error(`${contextLabel} URL not found in canonical sitemap-0.xml: ${link}`);
  }
  checkedLinks++;
}

for (const art of manifest.artifacts) {
  const jsonObj = JSON.parse(fs.readFileSync(path.join(repoRoot, art.jsonFile), 'utf8'));
  if (!Array.isArray(jsonObj.rows) || jsonObj.rows.length !== art.rowCount) {
    throw new Error(`${art.jsonFile}: rowCount mismatch (${jsonObj.rows?.length} vs ${art.rowCount})`);
  }

  const seenCatalogUrls = new Set();

  for (let i = 0; i < jsonObj.rows.length; i++) {
    const row = jsonObj.rows[i];
    for (const [k, v] of Object.entries(row)) {
      if (numericRateKey.test(k) && !stringOrNullable.test(k)) {
        if (v === undefined || v === null || typeof v !== 'number' || Number.isNaN(v)) {
          throw new Error(`${art.jsonFile} row[${i}].${k} invalid rate value: ${v}`);
        }
      }
      if (art.layer === 'tier_a_dataset' && /Pct$/i.test(k) && v !== null) {
        if (typeof v !== 'number' || v < 0 || v > 1) {
          throw new Error(`${art.jsonFile} row[${i}].${k} out-of-bounds decimal Pct [0..1]: ${v}`);
        }
      }
    }

    if (art.layer === 'tier_a_dataset') {
      totalTierARows++;
      if (!row.officialSourceUrl || !String(row.officialSourceUrl).startsWith('https://')) {
        throw new Error(`${art.jsonFile} row[${i}] missing valid https:// officialSourceUrl`);
      }
      if (!isoDateRx.test(String(row.lastVerified || ''))) {
        throw new Error(`${art.jsonFile} row[${i}] missing ISO lastVerified date`);
      }
      if (!['published_schedule', 'illustrative_benchmark'].includes(row.rateType)) {
        throw new Error(`${art.jsonFile} row[${i}] invalid rateType: ${row.rateType}`);
      }
      if (!row.verificationMethod) {
        throw new Error(`${art.jsonFile} row[${i}] missing verificationMethod`);
      }
      if (row.calculatorUrl !== null && row.calculatorUrl !== undefined) {
        assertCanonicalDeepLink(row.calculatorUrl, `${art.jsonFile} row[${i}].calculatorUrl`);
      }
    } else {
      totalCatalogRows++;
      if (!row.url) {
        throw new Error(`${art.jsonFile} row[${i}] missing url`);
      }
      assertCanonicalDeepLink(row.url, `${art.jsonFile} row[${i}].url`);
      if (seenCatalogUrls.has(row.url)) {
        throw new Error(`${art.jsonFile} duplicate catalog URL: ${row.url}`);
      }
      seenCatalogUrls.add(row.url);
    }
  }

  const csvLines = fs.readFileSync(path.join(repoRoot, art.csvFile), 'utf8').trim().split(/\r?\n/);
  if (csvLines.length - 1 !== jsonObj.rows.length) {
    throw new Error(`${art.csvFile}: CSV rows (${csvLines.length - 1}) != JSON rows (${jsonObj.rows.length})`);
  }
  console.log(`PASS ${art.id}: ${jsonObj.rows.length} rows (provenance + deep-link integrity verified)`);
}

// Validate README.md deep links (format + zero legacy slugs + optional sitemap check)
const readme = fs.readFileSync(path.join(repoRoot, 'README.md'), 'utf8');
const readmeDeepLinks = [...new Set([...readme.matchAll(/https:\/\/feeflowcalculator\.com\/[^\s)\]`"'>]+/g)].map((m) => m[0]))];
for (const u of readmeDeepLinks) {
  assertCanonicalDeepLink(u, 'README.md');
}

// Validate kaggle/dataset-metadata.json parity (slug, license, zero relative links, 100% CSV column schema parity)
const kaggleMetaPath = path.join(repoRoot, 'kaggle', 'dataset-metadata.json');
let kaggleColsVerified = 0;
if (fs.existsSync(kaggleMetaPath)) {
  const kMeta = JSON.parse(fs.readFileSync(kaggleMetaPath, 'utf8'));
  if (kMeta.id !== 'mihirrana15/global-payment-marketplace-pos-and-fx-fees-2026') {
    throw new Error(`kaggle/dataset-metadata.json unexpected id: ${kMeta.id}`);
  }
  if (!Array.isArray(kMeta.licenses) || !kMeta.licenses.some((l) => l.name === 'CC-BY-4.0')) {
    throw new Error('kaggle/dataset-metadata.json missing CC-BY-4.0 license');
  }
  if (/\]\(\.\//.test(kMeta.description || '')) {
    throw new Error('kaggle/dataset-metadata.json description contains broken relative ./ link');
  }
  const kDeepLinks = [...new Set([...(kMeta.description || '').matchAll(/https:\/\/feeflowcalculator\.com\/[^\s)\]`"'>]+/g)].map((m) => m[0]))];
  for (const u of kDeepLinks) {
    assertCanonicalDeepLink(u, 'kaggle/dataset-metadata.json');
  }
  for (const res of kMeta.resources || []) {
    const candidateData = path.join(repoRoot, 'data', res.path);
    const candidateCatalog = path.join(repoRoot, 'catalog', res.path);
    const csvPath = fs.existsSync(candidateData) ? candidateData : candidateCatalog;
    if (!fs.existsSync(csvPath)) {
      throw new Error(`kaggle/dataset-metadata.json resource not found: ${res.path}`);
    }
    const headerCols = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/)[0].split(',').map((s) => s.trim());
    const schemaFields = (res.schema && res.schema.fields) || [];
    const schemaCols = schemaFields.map((f) => f.name);
    if (JSON.stringify(headerCols) !== JSON.stringify(schemaCols)) {
      throw new Error(`kaggle/dataset-metadata.json column mismatch for ${res.path}: CSV=[${headerCols.join(',')}] vs META=[${schemaCols.join(',')}]`);
    }
    for (const f of schemaFields) {
      if (!f.description || f.description.trim().length < 10) {
        throw new Error(`kaggle/dataset-metadata.json missing/short description for ${res.path}.${f.name}`);
      }
      kaggleColsVerified++;
    }
  }
}

console.log(
  `\nALL CHECKS PASS: ${totalTierARows} Tier-A rows | ${totalCatalogRows} catalog rows | ${checkedLinks} canonical deep links verified` +
    (sitemapUrls ? ` (100% matched against ${sitemapUrls.size} sitemap URLs)` : ' (standalone CI mode)') +
    ` | ${readmeDeepLinks.length} unique deep links in README.md | ${kaggleColsVerified} Kaggle schema columns verified`
);
