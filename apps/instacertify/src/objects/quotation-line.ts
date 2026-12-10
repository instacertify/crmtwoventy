import { defineObject, FieldType } from 'twenty-sdk/define';

export const QUOTATIONLINE_UNIVERSAL_IDENTIFIER = '6816291b-6301-4fdb-9228-e31d4d58a5ac';

export default defineObject({
  universalIdentifier: '6816291b-6301-4fdb-9228-e31d4d58a5ac',
  nameSingular: 'quotationLine',
  namePlural: 'quotationLines',
  labelSingular: 'Quotation line',
  labelPlural: 'Quotation lines',
  description: 'One fee on a quotation. Currencies can mix. The INR amount uses the rate stored on the quotation.',
  icon: 'IconListDetails',
  labelIdentifierFieldMetadataUniversalIdentifier: 'd827bd1a-1f00-42b4-940c-86affe621587',
  fields: [
    {
      universalIdentifier: 'd827bd1a-1f00-42b4-940c-86affe621587',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'ce2cc933-4a26-40c8-b3f5-6bcb61483084',
      type: FieldType.SELECT,
      name: 'feeType',
      label: 'Fee type',
      icon: 'IconAbc',
      defaultValue: "'PROFESSIONAL'",
      options: [
        { value: 'PROFESSIONAL', label: 'Professional', position: 0, color: 'sky' },
        { value: 'GOVERNMENT', label: 'Government', position: 1, color: 'blue' },
        { value: 'TESTING', label: 'Laboratory', position: 2, color: 'orange' },
        { value: 'OTHER', label: 'Other', position: 3, color: 'green' },
      ],
    },
    {
      universalIdentifier: '25883177-7bda-46e4-8610-a190bf644999',
      type: FieldType.TEXT,
      name: 'details',
      label: 'Details',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: '4461e163-4227-498c-a0dd-6d4f496d2cc0',
      type: FieldType.TEXT,
      name: 'currencyCode',
      label: 'Currency',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'f53e5151-975f-4e98-89e4-64b4f510aa34',
      type: FieldType.NUMBER,
      name: 'rate',
      label: 'Rate',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'b844f45c-f175-442c-875a-31f23cfd5600',
      type: FieldType.NUMBER,
      name: 'quantity',
      label: 'Quantity',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'facffbbb-f384-4c2e-b61f-6bb0d147f1b1',
      type: FieldType.NUMBER,
      name: 'taxPercent',
      label: 'Tax percent',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '3fd79d1a-b7d8-44b8-89e1-40e74273c51b',
      type: FieldType.NUMBER,
      name: 'inrAmount',
      label: 'Amount INR',
      icon: 'IconAbc',
    },
  ],
});
