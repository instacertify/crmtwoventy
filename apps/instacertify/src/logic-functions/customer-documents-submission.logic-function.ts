import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { page } from './html';
import { records, twentyRest } from './twenty-rest';

type DocumentRequest = {
  id: string;
  name?: string;
  status?: string;
  customerSubmission?: string;
  shareToken?: string;
};

const handler = async (params: RoutePayload) => {
  const raw = params.rawBody ?? '';
  const body = (params.body ?? {}) as { token?: string; note?: string };
  const form = new URLSearchParams(typeof raw === 'string' ? raw : '');
  const token = body.token || form.get('token') || '';
  const note = (body.note || form.get('note') || '').trim();
  const rows = records<DocumentRequest>(await twentyRest('/documentRequests?limit=60'), 'documentRequests');
  const request = rows.find((row) => row.shareToken === token);
  if (!request) {
    return new Response(page('Documents', '<h1>Request not found</h1>'), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  if (request.status === 'FROZEN') {
    return new Response(page('Documents', '<h1>This set is frozen.</h1>'), {
      status: 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  const next = [request.customerSubmission, note].filter(Boolean).join('\n');
  await twentyRest(`/documentRequests/${request.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ customerSubmission: next }),
  });
  return new Response(page('Documents', `<h1>Received</h1><p>${request.name} has your note.</p>`), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
};

export default defineLogicFunction({
  universalIdentifier: '8b6a56cd-e80f-4058-904f-7d615514b43e',
  name: 'customer-documents-submission',
  description: 'Accepts a customer document note until the set is frozen.',
  timeoutSeconds: 20,
  handler,
  httpRouteTriggerSettings: {
    path: '/customer-documents-submission',
    httpMethod: HTTPMethod.POST,
    isAuthRequired: false,
  },
});
