import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const CUSTOMER_ON_QUOTATION_FIELD_ID = '607ea76f-7381-452e-9b4c-7037814f45bc';
export const QUOTATIONS_ON_COMPANY_FIELD_ID = 'dfd144de-5db7-44c2-b96f-b14c3c036603';

export default defineField({
  universalIdentifier: CUSTOMER_ON_QUOTATION_FIELD_ID,
  objectUniversalIdentifier: 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192',
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: QUOTATIONS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
