import { readFileSync } from 'node:fs';

const key = process.env.INSTACERTIFY_TWENTY_API_KEY
  || readFileSync('/home/ubuntu/.twenty/instacertify-api-key', 'utf8').trim();

async function rest(path, method = 'GET', body) {
  const response = await fetch(`http://127.0.0.1:3000/rest${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(`${method} ${path} ${response.status} ${text.slice(0, 400)}`);
  }
  return json;
}

function rows(body, keyName) {
  return body.data?.[keyName] ?? [];
}

function createdId(body) {
  const data = body.data ?? {};
  const record = Object.values(data).find((value) => value && typeof value === 'object' && value.id);
  return record?.id;
}

async function ensure(path, keyName, name, extra = {}) {
  const existing = rows(await rest(`${path}?limit=60`), keyName).find((row) => row.name === name);
  if (existing) return existing.id;
  return createdId(await rest(path, 'POST', { name, ...extra }));
}

const customerId = await ensure('/companies', 'companies', 'Aurora Electronics Pvt Ltd', {
  gstin: '06AAAAA0000A1Z5',
});

await ensure('/exchangeRates', 'exchangeRates', 'USD', { inrPerUnit: 92.5, effectiveOn: '2026-12-10' });
await ensure('/exchangeRates', 'exchangeRates', 'EUR', { inrPerUnit: 100, effectiveOn: '2026-12-10' });
await ensure('/exchangeRates', 'exchangeRates', 'GBP', { inrPerUnit: 117, effectiveOn: '2026-12-10' });

const formatId = await ensure('/quotationTemplates', 'quotationTemplates', 'BIS three-part quotation', {
  validityDays: 15,
  notes: 'Professional fees, government fees, and laboratory testing are separate. SAC 9983.',
});
const formatLines = [
  ['Professional fees', 'PROFESSIONAL', 'Application and coordination', 'INR', 40000, 1, 18],
  ['Government fees', 'GOVERNMENT', 'Statutory fee', 'INR', 15000, 1, 0],
  ['Laboratory testing', 'TESTING', 'IS 13252 test', 'USD', 420, 1, 0],
];
for (const [name, feeType, details, currency, rate, quantity, taxPercent] of formatLines) {
  await ensure('/templateLines', 'templateLines', name, {
    templateId: formatId, feeType, details, currencyCode: currency, rate, quantity, taxPercent,
  });
}

const quoteId = await ensure('/quotations', 'quotations', 'ICQ-2026-0001', {
  customerId,
  status: 'APPROVED',
  presentationCurrency: 'INR',
  totalInr: 101050,
  shareToken: 'demo-quote-aurora',
  internalNote: 'Margin note for staff only.',
});
const quoteLines = [
  ['Professional fees', 'PROFESSIONAL', 'Application and coordination', 'INR', 40000, 1, 18, 47200],
  ['Government fees', 'GOVERNMENT', 'Statutory fee', 'INR', 15000, 1, 0, 15000],
  ['Laboratory testing', 'TESTING', 'IS 13252 test', 'USD', 420, 1, 0, 38850],
];
for (const [name, feeType, details, currency, rate, quantity, taxPercent, inrAmount] of quoteLines) {
  await ensure('/quotationLines', 'quotationLines', name, {
    quotationId: quoteId, feeType, details, currencyCode: currency, rate, quantity, taxPercent, inrAmount,
  });
}

const bharat = await ensure('/labs', 'labs', 'Bharat Test House', { city: 'Gurugram' });
const surya = await ensure('/labs', 'labs', 'Surya Compliance Lab', { city: 'Noida' });
const harbour = await ensure('/labs', 'labs', 'Harbour Test Lab', { city: 'Singapore' });
const standardId = await ensure('/testingStandards', 'testingStandards', 'IS 13252');
await ensure('/labOffers', 'labOffers', 'IS 13252 at Bharat', {
  labId: bharat, standardId, currencyCode: 'INR', price: 24500, priceInr: 24500, tatDays: 12, isBetterPrice: true,
});
await ensure('/labOffers', 'labOffers', 'IS 13252 at Surya', {
  labId: surya, standardId, currencyCode: 'INR', price: 28000, priceInr: 28000, tatDays: 10, isBetterPrice: false,
});
await ensure('/labOffers', 'labOffers', 'IS 13252 at Harbour', {
  labId: harbour, standardId, currencyCode: 'USD', price: 420, priceInr: 38850, tatDays: 15, isBetterPrice: false,
});

await ensure('/testRequests', 'testRequests', 'TRF-2026-0001', {
  customerId,
  productName: 'Power bank',
  stage: 'SAMPLE_DISPATCHED_BY_CUSTOMER',
  labId: bharat,
  standardId,
  soldInr: 40000,
  purchaseInr: 24500,
  traceCode: 'ICDEMO001',
  internalNote: 'Purchase price stays off the customer trace page.',
});

await ensure('/documentRequirements', 'documentRequirements', 'Product photos', { service: 'BIS' });
await ensure('/documentRequirements', 'documentRequirements', 'Bill of materials', { service: 'BIS' });
await ensure('/documentRequests', 'documentRequests', 'BIS documents for Aurora', {
  customerId,
  status: 'OPEN',
  requiredDocuments: 'Product photos\nBill of materials\nIEC certificate',
  shareToken: 'demo-docs-aurora',
  internalNote: 'Do not show this note on the customer link.',
});

await ensure('/driveItems', 'driveItems', 'WPC credential', {
  customerId,
  kind: 'CREDENTIAL',
  renewalOn: '2026-12-30',
  secretNote: 'Portal password stays on this record.',
});

const roomId = await ensure('/projectRooms', 'projectRooms', 'Aurora consulting', {
  customerId,
  category: 'CONSULTING',
  status: 'IN_PROGRESS',
});
await ensure('/workLogs', 'workLogs', 'Kickoff call completed', {
  projectRoomId: roomId,
  doneOn: '2026-12-10',
});

console.log('demo ready', customerId);
