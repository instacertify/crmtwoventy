import { defineField, FieldType, OnDeleteAction, RelationType } from 'twenty-sdk/define';

export const STANDARD_ON_LABOFFER_FIELD_ID = '6499cdc2-7e44-4468-bf36-2c6435904823';
export const OFFERS_ON_TESTINGSTANDARD_FIELD_ID = 'ceccdb90-6ef4-4d43-be1c-b31c04785113';

export default defineField({
  universalIdentifier: STANDARD_ON_LABOFFER_FIELD_ID,
  objectUniversalIdentifier: '474a0567-5fa3-453d-9a9b-cdeaadece31c',
  type: FieldType.RELATION,
  name: 'standard',
  label: 'Standard',
  icon: 'IconLink',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5',
  relationTargetFieldMetadataUniversalIdentifier: OFFERS_ON_TESTINGSTANDARD_FIELD_ID,
  universalSettings: { relationType: RelationType.MANY_TO_ONE, onDelete: OnDeleteAction.SET_NULL },
});
