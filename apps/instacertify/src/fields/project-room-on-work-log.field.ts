import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const PROJECTROOM_ON_WORKLOG_FIELD_ID = 'c7ee9862-b5e2-4823-ac3a-d36eda61ef70';
export const WORKLOGS_ON_PROJECTROOM_FIELD_ID = 'c9cca6cc-acc0-4b2c-b261-073610c7b8b8';

export default defineField({
  universalIdentifier: PROJECTROOM_ON_WORKLOG_FIELD_ID,
  objectUniversalIdentifier: 'e4de2f9b-a79c-4f4c-a4fa-564bb8043b45',
  type: FieldType.RELATION,
  name: 'projectRoom',
  label: 'Project room',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '28ad1be6-dd38-481b-b5dc-4245c1d71fba',
  relationTargetFieldMetadataUniversalIdentifier: WORKLOGS_ON_PROJECTROOM_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
