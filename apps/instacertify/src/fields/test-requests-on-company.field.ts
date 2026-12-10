import { defineField, FieldType, RelationType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CUSTOMER_ON_TESTREQUEST_FIELD_ID, TESTREQUESTS_ON_COMPANY_FIELD_ID } from './customer-on-test-request.field';

export default defineField({
  universalIdentifier: TESTREQUESTS_ON_COMPANY_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'testRequests',
  label: 'Test requests',
  icon: 'IconClipboardCheck',
  relationTargetObjectMetadataUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  relationTargetFieldMetadataUniversalIdentifier: CUSTOMER_ON_TESTREQUEST_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
