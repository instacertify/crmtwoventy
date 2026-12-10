import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { escapeHtml, page } from './html';
import { records, twentyRest } from './twenty-rest';

type DocumentRequest = {
  id: string;
  name?: string;
  status?: string;
  requiredDocuments?: string;
  customerSubmission?: string;
  shareToken?: string;
};

async function findRequest(token: string) {
  const rows = records<DocumentRequest>(await twentyRest('/documentRequests?limit=60'), 'documentRequests');
  return rows.find((row) => row.shareToken === token);
}

const view = async (params: RoutePayload) => {
  const token = params.queryStringParameters?.token ?? '';
  const request = token ? await findRequest(token) : undefined;
  if (!request) {
    return new Response(page('Documents', '<h1>Request not found</h1>'), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  const items = (request.requiredDocuments ?? '').split('\n').filter(Boolean)
    .map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const frozen = request.status === 'FROZEN';
  const form = frozen
    ? '<p>This set is frozen.</p>'
    : `<form method="post" action="/s/customer-documents-submission">
        <input type="hidden" name="token" value="${escapeHtml(token)}" />
        <p><input name="note" placeholder="What you are sending" style="width:100%;padding:8px" /></p>
        <button>Send</button>
      </form>`;
  const html = page(request.name || 'Documents', `
    <p class="muted">Instacertify</p>
    <h1>${escapeHtml(request.name)}</h1>
    <ul>${items}</ul>
    <p>${escapeHtml(request.customerSubmission || 'Nothing sent yet.')}</p>
    ${form}
  `);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};

export default defineLogicFunction({
  universalIdentifier: '756cc068-75d8-4494-b73a-9d087a04394e',
  name: 'customer-documents',
  description: 'Customer document link. Internal notes are not shown.',
  timeoutSeconds: 20,
  handler: view,
  httpRouteTriggerSettings: {
    path: '/customer-documents',
    httpMethod: HTTPMethod.GET,
    isAuthRequired: false,
  },
});
