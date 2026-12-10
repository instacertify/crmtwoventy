import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const STANDARD_ON_TESTREQUEST_FIELD_ID = 'b7909fd0-0a10-4eda-beef-fd43059fe926';
export const TESTREQUESTS_ON_TESTINGSTANDARD_FIELD_ID = '27dee2a5-e0b0-4c54-b8b1-4eea2801e470';

export default defineField({
  universalIdentifier: STANDARD_ON_TESTREQUEST_FIELD_ID,
  objectUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  type: FieldType.RELATION,
  name: 'standard',
  label: 'Standard',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5',
  relationTargetFieldMetadataUniversalIdentifier: TESTREQUESTS_ON_TESTINGSTANDARD_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
