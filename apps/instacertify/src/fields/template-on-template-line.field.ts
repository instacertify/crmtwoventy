import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const TEMPLATE_ON_TEMPLATELINE_FIELD_ID = '218d113f-d975-4aee-ab81-97c9c84890bd';
export const LINES_ON_QUOTATIONTEMPLATE_FIELD_ID = '53e92290-fbf2-41ec-b864-a0c689dda53d';

export default defineField({
  universalIdentifier: TEMPLATE_ON_TEMPLATELINE_FIELD_ID,
  objectUniversalIdentifier: '4380daef-0328-4315-ae1d-e92394266dea',
  type: FieldType.RELATION,
  name: 'template',
  label: 'Format',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '965c5306-5eba-4db9-b0d1-43a89ba7500e',
  relationTargetFieldMetadataUniversalIdentifier: LINES_ON_QUOTATIONTEMPLATE_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
