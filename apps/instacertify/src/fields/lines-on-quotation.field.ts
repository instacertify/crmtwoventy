import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { QUOTATION_ON_QUOTATIONLINE_FIELD_ID, LINES_ON_QUOTATION_FIELD_ID } from './quotation-on-quotation-line.field';

export default defineField({
  universalIdentifier: LINES_ON_QUOTATION_FIELD_ID,
  objectUniversalIdentifier: 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192',
  type: FieldType.RELATION,
  name: 'lines',
  label: 'Lines',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '6816291b-6301-4fdb-9228-e31d4d58a5ac',
  relationTargetFieldMetadataUniversalIdentifier: QUOTATION_ON_QUOTATIONLINE_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
