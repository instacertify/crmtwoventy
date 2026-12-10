import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const LAB_ON_TESTREQUEST_FIELD_ID = 'd7d85afd-fc94-4318-aeab-873e5206426d';
export const TESTREQUESTS_ON_LAB_FIELD_ID = 'b437053f-9d4d-40f9-ac0f-977c86143dd3';

export default defineField({
  universalIdentifier: LAB_ON_TESTREQUEST_FIELD_ID,
  objectUniversalIdentifier: '1aceee4b-3975-4fd0-a496-f702254c243b',
  type: FieldType.RELATION,
  name: 'lab',
  label: 'Lab',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '49549266-8677-4dd0-af74-0a12671efbcf',
  relationTargetFieldMetadataUniversalIdentifier: TESTREQUESTS_ON_LAB_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
