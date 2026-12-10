import { defineObject, FieldType } from 'twenty-sdk/define';

export const QUOTATION_UNIVERSAL_IDENTIFIER = 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192';

export default defineObject({
  universalIdentifier: 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192',
  nameSingular: 'quotation',
  namePlural: 'quotations',
  labelSingular: 'Quotation',
  labelPlural: 'Quotations',
  description: 'A quotation for one customer. Books stay in INR. The customer link shows this quotation only.',
  icon: 'IconFileInvoice',
  labelIdentifierFieldMetadataUniversalIdentifier: '7c5fb777-1c2d-4adf-8397-e6d513536397',
  fields: [
    {
      universalIdentifier: '7c5fb777-1c2d-4adf-8397-e6d513536397',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '03b685d1-212c-4f82-8fd5-d6f9b540c5c7',
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconAbc',
      defaultValue: "'DRAFT'",
      options: [
        { value: 'DRAFT', label: 'Draft', position: 0, color: 'sky' },
        { value: 'SHARED', label: 'Shared', position: 1, color: 'blue' },
        { value: 'APPROVED', label: 'Approved', position: 2, color: 'orange' },
        { value: 'REJECTED', label: 'Declined', position: 3, color: 'red' },
      ],
    },
    {
      universalIdentifier: 'edb350bf-3d1b-4c16-9fa9-ce66e14a065a',
      type: FieldType.TEXT,
      name: 'presentationCurrency',
      label: 'Presentation currency',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'bec66ace-5da7-49bc-81d3-e8e14b8a4fff',
      type: FieldType.NUMBER,
      name: 'totalInr',
      label: 'Total INR',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '23b1d80d-4bbe-4473-9942-a2e4bf02a7bb',
      type: FieldType.TEXT,
      name: 'shareToken',
      label: 'Share token',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: 'ea4efdb2-c47a-4a86-872a-0b80341817e6',
      type: FieldType.TEXT,
      name: 'internalNote',
      label: 'Internal note',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
