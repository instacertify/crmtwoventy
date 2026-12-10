import { defineField, FieldType, RelationType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CUSTOMER_ON_DOCUMENTREQUEST_FIELD_ID, DOCUMENTREQUESTS_ON_COMPANY_FIELD_ID } from './customer-on-document-request.field';

export default defineField({
  universalIdentifier: DOCUMENTREQUESTS_ON_COMPANY_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'documentRequests',
  label: 'Document requests',
  icon: 'IconFiles',
  relationTargetObjectMetadataUniversalIdentifier: 'b5e04235-93ea-4525-bd72-6089ca07ebf3',
  relationTargetFieldMetadataUniversalIdentifier: CUSTOMER_ON_DOCUMENTREQUEST_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
