import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const QUOTATION_ON_QUOTATIONLINE_FIELD_ID = '5bf9eeac-0b03-41f3-9623-dcbe4b0392c2';
export const LINES_ON_QUOTATION_FIELD_ID = 'd6553a51-152a-4a63-933f-be968bb80e74';

export default defineField({
  universalIdentifier: QUOTATION_ON_QUOTATIONLINE_FIELD_ID,
  objectUniversalIdentifier: '6816291b-6301-4fdb-9228-e31d4d58a5ac',
  type: FieldType.RELATION,
  name: 'quotation',
  label: 'Quotation',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192',
  relationTargetFieldMetadataUniversalIdentifier: LINES_ON_QUOTATION_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
