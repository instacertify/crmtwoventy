import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const CUSTOMER_ON_DOCUMENTREQUEST_FIELD_ID = '0250583a-0181-4488-9c71-1803342fd0e3';
export const DOCUMENTREQUESTS_ON_COMPANY_FIELD_ID = '6760291c-6079-4bf2-8801-02fe65ec2549';

export default defineField({
  universalIdentifier: CUSTOMER_ON_DOCUMENTREQUEST_FIELD_ID,
  objectUniversalIdentifier: 'b5e04235-93ea-4525-bd72-6089ca07ebf3',
  type: FieldType.RELATION,
  name: 'customer',
  label: 'Customer',
  icon: 'IconBuilding',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '20202020-b374-4779-a561-80086cb2e17f',
  relationTargetFieldMetadataUniversalIdentifier: DOCUMENTREQUESTS_ON_COMPANY_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
