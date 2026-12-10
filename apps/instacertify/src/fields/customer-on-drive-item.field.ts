import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const CUSTOMER_ON_DRIVEITEM_FIELD_ID = 'a4b7806c-60ad-47bb-85a9-4bcdf0431f62';
export const DRIVEITEMS_ON_COMPANY_FIELD_ID = '4189340b-b8fa-4257-af86-0dee750bde4f';

export default defineField({
  universalIdentifier: CUSTOMER_ON_DRIVEITEM_FIELD_ID,
  objectUniversalIdentifier: '7243a860-f6d4-4bd7-a98a-1be6e2f60f6f',
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: DRIVEITEMS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
