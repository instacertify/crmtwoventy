import { defineObject, FieldType } from 'twenty-sdk/define';

export const QUOTATIONTEMPLATE_UNIVERSAL_IDENTIFIER = '965c5306-5eba-4db9-b0d1-43a89ba7500e';

export default defineObject({
  universalIdentifier: '965c5306-5eba-4db9-b0d1-43a89ba7500e',
  nameSingular: 'quotationTemplate',
  namePlural: 'quotationTemplates',
  labelSingular: 'Quotation format',
  labelPlural: 'Quotation library',
  description: 'A reusable quotation format. A quotation copies it, then keeps its own wording.',
  icon: 'IconTemplate',
  labelIdentifierFieldMetadataUniversalIdentifier: '76af5f22-7bcd-47bb-8110-30cc9f499d3b',
  fields: [
    {
      universalIdentifier: '76af5f22-7bcd-47bb-8110-30cc9f499d3b',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '3c6cdbed-9300-4b87-86df-c74d582465b3',
      type: FieldType.NUMBER,
      name: 'validityDays',
      label: 'Validity days',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'be3a0000-125f-44d8-808d-727ad2917af2',
      type: FieldType.TEXT,
      name: 'notes',
      label: 'Notes',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
