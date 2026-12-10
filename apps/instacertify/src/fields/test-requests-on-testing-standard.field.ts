import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { STANDARD_ON_TESTREQUEST_FIELD_ID, TESTREQUESTS_ON_TESTINGSTANDARD_FIELD_ID } from './standard-on-test-request.field';

export default defineField({
  universalIdentifier: TESTREQUESTS_ON_TESTINGSTANDARD_FIELD_ID,
  objectUniversalIdentifier: '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5',
  type: FieldType.RELATION,
  name: 'testRequests',
  label: 'Test requests',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  relationTargetFieldMetadataUniversalIdentifier: STANDARD_ON_TESTREQUEST_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
