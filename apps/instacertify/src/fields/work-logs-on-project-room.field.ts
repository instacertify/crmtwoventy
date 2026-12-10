import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { PROJECTROOM_ON_WORKLOG_FIELD_ID, WORKLOGS_ON_PROJECTROOM_FIELD_ID } from './project-room-on-work-log.field';

export default defineField({
  universalIdentifier: WORKLOGS_ON_PROJECTROOM_FIELD_ID,
  objectUniversalIdentifier: '28ad1be6-dd38-481b-b5dc-4245c1d71fba',
  type: FieldType.RELATION,
  name: 'workLogs',
  label: 'Work logs',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: 'e4de2f9b-a79c-4f4c-a4fa-564bb8043b45',
  relationTargetFieldMetadataUniversalIdentifier: PROJECTROOM_ON_WORKLOG_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
