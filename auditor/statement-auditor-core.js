/**
 * FeeFlow Open-Source Stripe Statement Auditor — Core Pure-JS Forensic Engine
 * License: MIT (https://github.com/feeflow-hq/global-payment-fees-2026)
 *
 * PRIVACY GUARANTEE (INDEPENDENTLY AUDITABLE):
 * - Zero `fetch`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon`, or remote network calls.
 * - Pure deterministic functions operating strictly on in-memory parsed CSV row arrays.
 * - Identical logic used client-side on https://feeflowcalculator.com/tools/stripe-statement-auditor
 */

export function normalizeHeader(header) {
  return String(header || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function parseMoney(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') return Number.isNaN(val) ? 0 : val;

  let str = String(val).trim();
  let isNegative = false;
  if (str.startsWith('(') && str.endsWith(')')) {
    isNegative = true;
    str = str.slice(1, -1);
  } else if (str.startsWith('-')) {
    isNegative = true;
    str = str.slice(1);
  }

  str = str.replace(/[^0-9.,]/g, '');
  if (str.includes(',') && str.includes('.')) {
    if (str.indexOf(',') < str.indexOf('.')) {
      str = str.replace(/,/g, '');
    } else {
      str = str.replace(/\./g, '').replace(',', '.');
    }
  } else if (str.includes(',')) {
    const parts = str.split(',');
    if (parts[parts.length - 1].length === 2) {
      str = str.replace(',', '.');
    } else {
      str = str.replace(/,/g, '');
    }
  }

  const num = parseFloat(str);
  if (Number.isNaN(num)) return 0;
  return isNegative ? -num : num;
}

export function detectColumns(headers) {
  const normMap = {};
  for (const h of headers || []) {
    normMap[normalizeHeader(h)] = h;
  }
  const amtCandidates = ['amount', 'gross', 'grossamount', 'convertedamount', 'total', 'customerfacingamount', 'value', 'net'];
  const feeCandidates = ['fee', 'fees', 'processingfee', 'totalfee', 'stripefee', 'feecents'];
  const countryCandidates = ['cardcountry', 'customercountry', 'country', 'paymentmethoddetailscardcountry', 'issuingcountry', 'paymentmethodcountry'];
  const typeCandidates = ['reportingcategory', 'type', 'status', 'eventtype', 'description', 'transactiontype'];

  return {
    amtKey: normMap[amtCandidates.find((c) => normMap[c])] || '',
    feeKey: normMap[feeCandidates.find((c) => normMap[c])] || '',
    countryKey: normMap[countryCandidates.find((c) => normMap[c])] || '',
    typeKey: normMap[typeCandidates.find((c) => normMap[c])] || '',
  };
}

export function detectDenomination(rows, amtKey, feeKey) {
  const sample = (rows || []).slice(0, 50);
  let hasDecimals = false;
  let allIntegers = true;
  let validPairs = 0;
  const feeToAmtRatios = [];

  for (const r of sample) {
    const rawAmt = r[amtKey];
    const rawFee = feeKey ? r[feeKey] : null;
    if (rawAmt === undefined || rawAmt === null || rawAmt === '') continue;

    const amt = parseMoney(rawAmt);
    const fee = feeKey ? parseMoney(rawFee) : 0;

    if (amt !== 0) {
      if (!Number.isInteger(amt) || (feeKey && !Number.isInteger(fee))) {
        hasDecimals = true;
        allIntegers = false;
        break;
      }
      validPairs++;
      if (fee > 0 && amt > 0) {
        feeToAmtRatios.push(fee / amt);
      }
    }
  }

  if (hasDecimals) return 'dollars';
  if (allIntegers && validPairs > 0) {
    const avgAmt = sample.reduce((acc, r) => acc + Math.abs(parseMoney(r[amtKey])), 0) / validPairs;
    if (avgAmt >= 100) {
      const avgRatio = feeToAmtRatios.length > 0
        ? feeToAmtRatios.reduce((a, b) => a + b, 0) / feeToAmtRatios.length
        : 0.03;
      if (avgRatio >= 0.01 && avgRatio <= 0.25) return 'cents';
    }
  }
  return 'dollars';
}

export function auditStatementRows(rows, mapping = {}, options = {}) {
  const homeCountry = String(options.homeCountry || 'US').toUpperCase();
  const basePct = Number.isFinite(options.baselinePct) ? options.baselinePct : 0.029;
  const baseFixed = Number.isFinite(options.baselineFixed) ? options.baselineFixed : 0.3;

  if (!Array.isArray(rows) || rows.length === 0) {
    return {
      totalRows: 0,
      chargeCount: 0,
      refundCount: 0,
      disputeCount: 0,
      intlCount: 0,
      grossVolume: 0,
      totalFees: 0,
      effectiveRatePct: 0,
      baselineFees: 0,
      excessOverBaseline: 0,
      denomination: 'dollars',
    };
  }

  const headers = Object.keys(rows[0] || {});
  const detected = detectColumns(headers);
  const amtKey = mapping.amtKey || detected.amtKey;
  const feeKey = mapping.feeKey !== undefined ? mapping.feeKey : detected.feeKey;
  const countryKey = mapping.countryKey !== undefined ? mapping.countryKey : detected.countryKey;
  const typeKey = mapping.typeKey !== undefined ? mapping.typeKey : detected.typeKey;
  const denom = mapping.denom && mapping.denom !== 'auto'
    ? mapping.denom
    : detectDenomination(rows, amtKey, feeKey);
  const divisor = denom === 'cents' ? 100 : 1;

  let chargeCount = 0;
  let refundCount = 0;
  let disputeCount = 0;
  let intlCount = 0;
  let grossVolume = 0;
  let totalFees = 0;

  for (const r of rows) {
    const rawAmt = parseMoney(r[amtKey]) / divisor;
    const rawFee = feeKey ? Math.abs(parseMoney(r[feeKey])) / divisor : 0;
    const rowType = String(typeKey ? r[typeKey] || '' : '').toLowerCase();
    const cardCountry = String(countryKey ? r[countryKey] || '' : '').trim().toUpperCase();

    if (rowType.includes('refund') || rawAmt < 0) {
      refundCount++;
      totalFees += rawFee;
      continue;
    }
    if (rowType.includes('dispute') || rowType.includes('chargeback')) {
      disputeCount++;
      totalFees += rawFee;
      continue;
    }
    if (rawAmt > 0) {
      chargeCount++;
      grossVolume += rawAmt;
      totalFees += feeKey ? rawFee : rawAmt * basePct + baseFixed;
      if (cardCountry && cardCountry !== homeCountry) {
        intlCount++;
      }
    }
  }

  const baselineFees = grossVolume * basePct + chargeCount * baseFixed;
  const effectiveRatePct = grossVolume > 0 ? (totalFees / grossVolume) * 100 : 0;

  return {
    totalRows: rows.length,
    chargeCount,
    refundCount,
    disputeCount,
    intlCount,
    grossVolume: Number(grossVolume.toFixed(2)),
    totalFees: Number(totalFees.toFixed(2)),
    effectiveRatePct: Number(effectiveRatePct.toFixed(3)),
    baselineFees: Number(baselineFees.toFixed(2)),
    excessOverBaseline: Number(Math.max(0, totalFees - baselineFees).toFixed(2)),
    denomination: denom,
  };
}
