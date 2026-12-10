import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { escapeHtml, page } from './html';
import { records, twentyRest } from './twenty-rest';

type Quote = {
  id: string;
  name: string;
  status: string;
  presentationCurrency?: string;
  totalInr?: number;
  shareToken?: string;
};

type Line = {
  name?: string;
  quotationId?: string;
  feeType?: string;
  details?: string;
  currencyCode?: string;
  rate?: number;
  quantity?: number;
  inrAmount?: number;
};

async function findQuote(token: string) {
  const quotes = records<Quote>(await twentyRest('/quotations?limit=60'), 'quotations');
  return quotes.find((quote) => quote.shareToken === token);
}

const handler = async (params: RoutePayload) => {
  const token = params.queryStringParameters?.token ?? '';
  const quote = token ? await findQuote(token) : undefined;
  if (!quote) {
    return new Response(page('Quotation', '<h1>Quotation not found</h1>'), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  const lines = records<Line>(await twentyRest('/quotationLines?limit=100'), 'quotationLines')
    .filter((line) => line.quotationId === quote.id);
  const rows = lines.map((line) => `<tr>
    <td>${escapeHtml(line.feeType)}</td>
    <td>${escapeHtml(line.name)}</td>
    <td>${escapeHtml(line.quantity)} × ${escapeHtml(line.rate)} ${escapeHtml(line.currencyCode)}</td>
    <td>₹${escapeHtml(line.inrAmount)}</td>
  </tr>`).join('');
  const decided = quote.status === 'APPROVED' || quote.status === 'REJECTED';
  const form = decided
    ? `<p>This quotation is ${escapeHtml(quote.status === 'APPROVED' ? 'approved' : 'declined')}.</p>`
    : `<form method="post" action="/s/customer-quote-decision">
        <input type="hidden" name="token" value="${escapeHtml(token)}" />
        <button name="decision" value="approved">Approve</button>
        <button name="decision" value="rejected">Do not approve</button>
      </form>`;

  const html = page(`Quotation ${quote.name}`, `
    <p class="muted">Instacertify</p>
    <h1>Quotation ${escapeHtml(quote.name)}</h1>
    <p>Presented in ${escapeHtml(quote.presentationCurrency || 'INR')}. The total in INR is ₹${escapeHtml(quote.totalInr)}.</p>
    <table>
      <tr><th>Fee</th><th>Description</th><th>Rate</th><th>INR</th></tr>
      ${rows}
    </table>
    ${form}
  `);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};

export default defineLogicFunction({
  universalIdentifier: 'aae35d88-8173-45ab-944e-4517848ddf95',
  name: 'customer-quote',
  description: 'Shows a shared quotation to the customer.',
  timeoutSeconds: 20,
  handler,
  httpRouteTriggerSettings: {
    path: '/customer-quote',
    httpMethod: HTTPMethod.GET,
    isAuthRequired: false,
  },
});
