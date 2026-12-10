import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const CUSTOMER_ON_TESTREQUEST_FIELD_ID = 'afdb1ef0-f88f-4269-8ee8-4beb10f6eb86';
export const TESTREQUESTS_ON_COMPANY_FIELD_ID = '61b52132-d32d-41f7-ba39-ef9ae247d91b';

export default defineField({
  universalIdentifier: CUSTOMER_ON_TESTREQUEST_FIELD_ID,
  objectUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: TESTREQUESTS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
