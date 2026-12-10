import { defineObject, FieldType } from 'twenty-sdk/define';

export const DOCUMENTREQUEST_UNIVERSAL_IDENTIFIER = 'b5e04235-93ea-4525-bd72-6089ca07ebf3';

export default defineObject({
  universalIdentifier: 'b5e04235-93ea-4525-bd72-6089ca07ebf3',
  nameSingular: 'documentRequest',
  namePlural: 'documentRequests',
  labelSingular: 'Document request',
  labelPlural: 'Document requests',
  description: 'A set of documents asked of one customer. The customer link hides internal notes.',
  icon: 'IconFiles',
  labelIdentifierFieldMetadataUniversalIdentifier: '30b0b9ea-cb6a-4df0-a4ae-ab0b83391d03',
  fields: [
    {
      universalIdentifier: '30b0b9ea-cb6a-4df0-a4ae-ab0b83391d03',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'a2fd85f1-6dfa-4c97-805d-ab06720497e5',
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconAbc',
      defaultValue: "'OPEN'",
      options: [
        { value: 'OPEN', label: 'Open', position: 0, color: 'sky' },
        { value: 'FROZEN', label: 'Frozen', position: 1, color: 'blue' },
      ],
    },
    {
      universalIdentifier: '49edf0fc-ae9a-4af7-997b-c3d983ea947a',
      type: FieldType.TEXT,
      name: 'requiredDocuments',
      label: 'Required documents',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '6c2436f3-bc21-4c16-aeb5-57f2c269506a',
      type: FieldType.TEXT,
      name: 'customerSubmission',
      label: 'Customer submission',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: '4676a133-9fe1-46be-a1cb-c5b3ac272b44',
      type: FieldType.TEXT,
      name: 'shareToken',
      label: 'Share token',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: '0f6f9afe-4980-4130-be21-ccf4b709d568',
      type: FieldType.TEXT,
      name: 'internalNote',
      label: 'Internal note',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
