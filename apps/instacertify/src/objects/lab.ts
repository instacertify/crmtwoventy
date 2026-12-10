import { defineObject, FieldType } from 'twenty-sdk/define';

export const LAB_UNIVERSAL_IDENTIFIER = '49549266-8677-4dd0-af74-0a12671efbcf';

export default defineObject({
  universalIdentifier: '49549266-8677-4dd0-af74-0a12671efbcf',
  nameSingular: 'lab',
  namePlural: 'labs',
  labelSingular: 'Lab',
  labelPlural: 'Labs',
  description: 'A laboratory that can run a test.',
  icon: 'IconMicroscope',
  labelIdentifierFieldMetadataUniversalIdentifier: 'f1f8a968-772d-4ccd-91b2-a32288b3e056',
  fields: [
    {
      universalIdentifier: 'f1f8a968-772d-4ccd-91b2-a32288b3e056',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '03371f8f-fbdb-420d-8bb1-29aba592f9b0',
      type: FieldType.TEXT,
      name: 'city',
      label: 'City',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
