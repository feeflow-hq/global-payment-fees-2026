import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditStatementRows, detectDenomination, parseMoney } from './statement-auditor-core.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreSource = fs.readFileSync(path.join(__dirname, 'statement-auditor-core.js'), 'utf8');

// 1. Static zero-network guarantee check (strips comments before scanning)
const codeOnly = coreSource.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const forbiddenNetworkApis = [/\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bWebSocket\b/, /\bsendBeacon\b/, /\bhttp\.request\b/, /\bhttps\.request\b/];
for (const rx of forbiddenNetworkApis) {
  assert.equal(rx.test(codeOnly), false, `Forbidden network call detected in statement-auditor-core.js: ${rx}`);
}

// 2. Money parsing & denomination detection
assert.equal(parseMoney('$1,250.50'), 1250.5);
assert.equal(parseMoney('(45.25)'), -45.25);
assert.equal(parseMoney('1.234,56'), 1234.56);

const sampleCents = [
  { amount: 10000, fee: 320, card_country: 'US', reporting_category: 'charge' },
  { amount: 20000, fee: 910, card_country: 'GB', reporting_category: 'charge' },
  { amount: -5000, fee: 0, card_country: 'US', reporting_category: 'refund' },
];
assert.equal(detectDenomination(sampleCents, 'amount', 'fee'), 'cents');

// 3. Forensic audit math check
const res = auditStatementRows(sampleCents);
assert.equal(res.chargeCount, 2);
assert.equal(res.refundCount, 1);
assert.equal(res.intlCount, 1);
assert.equal(res.grossVolume, 300);
assert.equal(res.totalFees, 12.3);
assert.equal(res.effectiveRatePct, 4.1);
assert.equal(res.baselineFees, 9.3);
assert.equal(res.excessOverBaseline, 3);

console.log('PASS: statement-auditor-core.js verified (0 network APIs, 100% deterministic math).');
