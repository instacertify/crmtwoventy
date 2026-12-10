import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { LAB_ON_TESTREQUEST_FIELD_ID, TESTREQUESTS_ON_LAB_FIELD_ID } from './lab-on-test-request.field';

export default defineField({
  universalIdentifier: TESTREQUESTS_ON_LAB_FIELD_ID,
  objectUniversalIdentifier: '49549266-8677-4dd0-af74-0a12671efbcf',
  type: FieldType.RELATION,
  name: 'testRequests',
  label: 'Test requests',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  relationTargetFieldMetadataUniversalIdentifier: LAB_ON_TESTREQUEST_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
