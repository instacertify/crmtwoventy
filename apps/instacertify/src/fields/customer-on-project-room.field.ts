import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const CUSTOMER_ON_PROJECTROOM_FIELD_ID = '5c824604-ad71-47a8-ac3a-1ce7cf49a66d';
export const PROJECTROOMS_ON_COMPANY_FIELD_ID = '579743f8-fd72-476a-bf3d-67e173acd80a';

export default defineField({
  universalIdentifier: CUSTOMER_ON_PROJECTROOM_FIELD_ID,
  objectUniversalIdentifier: '28ad1be6-dd38-481b-b5dc-4245c1d71fba',
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: PROJECTROOMS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
