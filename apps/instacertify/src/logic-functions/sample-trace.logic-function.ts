import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { escapeHtml, page } from './html';
import { records, twentyRest } from './twenty-rest';

const STAGES: Record<string, string> = {
  TRF_GENERATED: 'TRF generated',
  SAMPLE_DISPATCHED_BY_CUSTOMER: 'Sample dispatched by customer',
  RECEIVED_AT_FACILITY: 'Received at our facility',
  DISPATCHED_TO_LAB: 'Dispatched to lab',
  TESTING_STARTED: 'Testing started',
  TESTING_IN_PROGRESS: 'Testing in progress',
  DRAFT_AVAILABLE: 'Draft available',
  DRAFT_SHARED_WITH_CUSTOMER: 'Draft shared with customer',
  DRAFT_APPROVED_BY_CUSTOMER: 'Draft approved by customer',
  REPORT_PRINTED: 'Report printed',
  REPORT_UPLOADED: 'Report uploaded',
};

type RequestRow = {
  name?: string;
  productName?: string;
  stage?: string;
  traceCode?: string;
  reportNumber?: string;
};

const handler = async (params: RoutePayload) => {
  const code = params.queryStringParameters?.code ?? '';
  const rows = records<RequestRow>(await twentyRest('/testRequests?limit=60'), 'testRequests');
  const request = rows.find((row) => row.traceCode === code);
  if (!request) {
    return new Response(page('Trace', '<h1>Sample not found</h1>'), {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  const html = page(`Trace ${code}`, `
    <p class="muted">Instacertify sample trace</p>
    <h1>${escapeHtml(request.productName || request.name)}</h1>
    <p>Request ${escapeHtml(request.name)}</p>
    <p>Stage: ${escapeHtml(STAGES[request.stage ?? ''] || request.stage)}</p>
    ${request.reportNumber ? `<p>Report ${escapeHtml(request.reportNumber)}</p>` : ''}
  `);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};

export default defineLogicFunction({
  universalIdentifier: '777d142c-caa9-446f-9d3a-8aced4b24f31',
  name: 'sample-trace',
  description: 'Public sample trace. Prices are not included.',
  timeoutSeconds: 20,
  handler,
  httpRouteTriggerSettings: {
    path: '/sample-trace',
    httpMethod: HTTPMethod.GET,
    isAuthRequired: false,
  },
});
