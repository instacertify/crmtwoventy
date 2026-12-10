import { defineLogicFunction, HTTPMethod } from 'twenty-sdk/define';
import { Response, type RoutePayload } from 'twenty-sdk/logic-function';

import { records, twentyRest } from './twenty-rest';

const INDIA = new Set(['india', 'in', 'bharat', 'republic of india']);

type CaptureBody = {
  name?: string;
  phone?: string;
  companyName?: string;
  country?: string;
  city?: string;
  email?: string;
  source?: string;
  message?: string;
};

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function digits(phone: string) {
  return phone.replace(/\D/g, '');
}

const handler = async (params: RoutePayload) => {
  const body = (params.body ?? {}) as CaptureBody;
  const name = text(body.name);
  const phone = text(body.phone);
  const companyName = text(body.companyName);
  const country = text(body.country);
  const city = text(body.city);
  const email = text(body.email);
  const message = text(body.message);
  const sourceName = text(body.source) || 'Website';

  if (!name || !companyName || !country) {
    return new Response(
      { error: 'Name, company and country are required.' },
      { status: 400 },
    );
  }
  if (digits(phone).length < 8) {
    return new Response(
      { error: 'Phone needs at least 8 digits.' },
      { status: 400 },
    );
  }
  if (INDIA.has(country.toLowerCase()) && !city) {
    return new Response(
      { error: 'City is required when the country is India.' },
      { status: 400 },
    );
  }

  const sources = records<{ id: string; name: string }>(
    await twentyRest('/leadSources?limit=100'),
    'leadSources',
  );
  const source = sources.find((item) => item.name.toLowerCase() === sourceName.toLowerCase());
  if (!source) {
    return new Response(
      { error: `Unknown lead source "${sourceName}". Add it under Lead sources first.` },
      { status: 400 },
    );
  }

  const created = await twentyRest('/leads', {
    method: 'POST',
    body: JSON.stringify({
      name,
      phone,
      companyName,
      country,
      city: city || null,
      email: email || null,
      message: message || null,
      status: 'NEW',
      sourceId: source.id,
    }),
  });
  const lead = (created.data?.createLead ?? created.data?.lead) as { id?: string } | undefined;

  return new Response({ id: lead?.id ?? null, source: source.name }, { status: 201 });
};

export default defineLogicFunction({
  universalIdentifier: 'e4d3c2b1-a0f9-4e8d-9c7b-6a5f4e3d2c1b',
  name: 'capture-lead',
  description: 'Accepts a lead from the Instacertify website or another system.',
  timeoutSeconds: 20,
  handler,
  httpRouteTriggerSettings: {
    path: '/leads',
    httpMethod: HTTPMethod.POST,
    isAuthRequired: true,
  },
});
