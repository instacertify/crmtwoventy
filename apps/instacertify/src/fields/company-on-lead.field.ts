import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead';

export const COMPANY_ON_LEAD_FIELD_ID = 'c00a7757-cc43-4c9d-ad0f-30a592fa4b86';
export const LEADS_ON_COMPANY_FIELD_ID = '9cf7cad8-1f82-4c94-b468-3f23325ad118';

export default defineField({
  universalIdentifier: COMPANY_ON_LEAD_FIELD_ID,
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  description: 'The company this lead belongs to.',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: LEADS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
