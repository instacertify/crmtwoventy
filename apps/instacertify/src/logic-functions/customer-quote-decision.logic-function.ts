import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { page } from './html';
import { records, twentyRest } from './twenty-rest';

type Quote = { id: string; name: string; status: string; shareToken?: string };

const handler = async (params: RoutePayload) => {
  const raw = params.rawBody ?? '';
  const body = (params.body ?? {}) as { token?: string; decision?: string };
  const paramsFromForm = new URLSearchParams(typeof raw === 'string' ? raw : '');
  const token = body.token || paramsFromForm.get('token') || '';
  const decision = body.decision || paramsFromForm.get('decision') || '';
  const quotes = records<Quote>(await twentyRest('/quotations?limit=60'), 'quotations');
  const quote = quotes.find((item) => item.shareToken === token);
  if (!quote) {
    return new Response(page('Quotation', '<h1>Quotation not found</h1>'), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  if (decision !== 'approved' && decision !== 'rejected') {
    return new Response(page('Quotation', '<h1>Choose approve or do not approve.</h1>'), {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  const status = decision === 'approved' ? 'APPROVED' : 'REJECTED';
  await twentyRest(`/quotations/${quote.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  const html = page('Quotation', `<h1>${status === 'APPROVED' ? 'Approved' : 'Not approved'}</h1><p>Quotation ${quote.name} is recorded.</p>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};

export default defineLogicFunction({
  universalIdentifier: 'e23a6eb2-7add-42a0-9f82-90b541cbc82f',
  name: 'customer-quote-decision',
  description: 'Records the customer approve or decline.',
  timeoutSeconds: 20,
  handler,
  httpRouteTriggerSettings: {
    path: '/customer-quote-decision',
    httpMethod: HTTPMethod.POST,
    isAuthRequired: false,
  },
});
