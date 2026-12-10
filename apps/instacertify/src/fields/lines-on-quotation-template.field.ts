import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { TEMPLATE_ON_TEMPLATELINE_FIELD_ID, LINES_ON_QUOTATIONTEMPLATE_FIELD_ID } from './template-on-template-line.field';

export default defineField({
  universalIdentifier: LINES_ON_QUOTATIONTEMPLATE_FIELD_ID,
  objectUniversalIdentifier: '965c5306-5eba-4db9-b0d1-43a89ba7500e',
  type: FieldType.RELATION,
  name: 'lines',
  label: 'Lines',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '4380daef-0328-4315-ae1d-e92394266dea',
  relationTargetFieldMetadataUniversalIdentifier: TEMPLATE_ON_TEMPLATELINE_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
