import { defineField, FieldType } from 'twenty-sdk/define';

export default defineField({
  universalIdentifier: '66228145-e36a-4ae1-99f6-0c2356a157f5',
  objectUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  name: 'gstin',
  label: 'GSTIN',
  description: 'India GST number for this customer.',
  icon: 'IconId',
  type: FieldType.TEXT,
  isNullable: true,
});
