import { defineObject, FieldType } from 'twenty-sdk/define';

export const TEMPLATELINE_UNIVERSAL_IDENTIFIER = '4380daef-0328-4315-ae1d-e92394266dea';

export default defineObject({
  universalIdentifier: '4380daef-0328-4315-ae1d-e92394266dea',
  nameSingular: 'templateLine',
  namePlural: 'templateLines',
  labelSingular: 'Format line',
  labelPlural: 'Format lines',
  description: 'One fee line inside a quotation format.',
  icon: 'IconList',
  labelIdentifierFieldMetadataUniversalIdentifier: '4246ede0-fe59-435d-ab6b-b23af9dbe384',
  fields: [
    {
      universalIdentifier: '4246ede0-fe59-435d-ab6b-b23af9dbe384',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '57cd0cde-90c0-4f2a-83c8-3a6b958bbd7d',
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
      universalIdentifier: 'c224d447-7008-49ba-b206-7424907f5bbe',
      type: FieldType.TEXT,
      name: 'details',
      label: 'Details',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: 'a2532261-49f2-4497-b829-a0fcee79939c',
      type: FieldType.TEXT,
      name: 'currencyCode',
      label: 'Currency',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'd0f77423-e28d-413e-be04-49ca8f465f86',
      type: FieldType.NUMBER,
      name: 'rate',
      label: 'Rate',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'd2a120a0-f482-4eca-bae4-0531f0ce9de1',
      type: FieldType.NUMBER,
      name: 'quantity',
      label: 'Quantity',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '7e50071b-7fef-4429-848b-5bc05e3be56c',
      type: FieldType.NUMBER,
      name: 'taxPercent',
      label: 'Tax percent',
      icon: 'IconAbc',
    },
  ],
});
