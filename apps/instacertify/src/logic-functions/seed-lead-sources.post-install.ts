import { definePostInstallLogicFunction } from 'twenty-sdk/define';

import { records, twentyRest } from './twenty-rest';

const SOURCES = [
  'Website',
  'IndiaMART',
  'Google Ads',
  'Google search',
  'Phone calls',
  'Consultants',
];

const handler = async () => {
  const existing = records<{ name?: string }>(
    await twentyRest('/leadSources?limit=100'),
    'leadSources',
  );
  const names = new Set(existing.map((source) => source.name));
  const created: string[] = [];

  for (const name of SOURCES) {
    if (names.has(name)) continue;
    await twentyRest('/leadSources', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    created.push(name);
  }

  return { created };
};

export default definePostInstallLogicFunction({
  universalIdentifier: 'f1e2d3c4-b5a6-4789-8def-0123456789ab',
  name: 'seed-lead-sources',
  description: 'Adds the starting lead sources. Further sources are added as records.',
  timeoutSeconds: 30,
  shouldRunSynchronously: true,
  shouldRunOnVersionUpgrade: true,
  handler,
});
