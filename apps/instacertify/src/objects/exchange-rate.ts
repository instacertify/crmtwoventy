import { defineObject, FieldType } from 'twenty-sdk/define';

export const EXCHANGERATE_UNIVERSAL_IDENTIFIER = '01abbdf7-ed65-4fd6-af6e-18304a4df142';

export default defineObject({
  universalIdentifier: '01abbdf7-ed65-4fd6-af6e-18304a4df142',
  nameSingular: 'exchangeRate',
  namePlural: 'exchangeRates',
  labelSingular: 'Exchange rate',
  labelPlural: 'Exchange rates',
  description: 'INR value of one unit of another currency. Update these each week.',
  icon: 'IconCoin',
  labelIdentifierFieldMetadataUniversalIdentifier: '8efea75c-e471-42e6-8dce-daaa0fd468b6',
  fields: [
    {
      universalIdentifier: '8efea75c-e471-42e6-8dce-daaa0fd468b6',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Currency',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '6631f212-fff9-4029-888c-9b33498a8b65',
      type: FieldType.NUMBER,
      name: 'inrPerUnit',
      label: 'INR per unit',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'a606dbf6-3c21-4cf6-b363-cc96154d2835',
      type: FieldType.DATE,
      name: 'effectiveOn',
      label: 'Effective on',
      icon: 'IconAbc',
    },
  ],
});
