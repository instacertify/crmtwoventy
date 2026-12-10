import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const LAB_ON_LABOFFER_FIELD_ID = '5de39b93-ade9-45fc-9ce3-8ff36a79eb85';
export const OFFERS_ON_LAB_FIELD_ID = '13f47a4a-c448-404f-884b-3d8858c3ab46';

export default defineField({
  universalIdentifier: LAB_ON_LABOFFER_FIELD_ID,
  objectUniversalIdentifier: '474a0567-5fa3-453d-9a9b-cdeaadece31c',
  type: FieldType.RELATION,
  name: 'lab',
  label: 'Lab',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '49549266-8677-4dd0-af74-0a12671efbcf',
  relationTargetFieldMetadataUniversalIdentifier: OFFERS_ON_LAB_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
