import { defineObject, FieldType } from 'twenty-sdk/define';

export const TESTINGSTANDARD_UNIVERSAL_IDENTIFIER = '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5';

export default defineObject({
  universalIdentifier: '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5',
  nameSingular: 'testingStandard',
  namePlural: 'testingStandards',
  labelSingular: 'Testing standard',
  labelPlural: 'Testing standards',
  description: 'A standard a lab can test against.',
  icon: 'IconCertificate',
  labelIdentifierFieldMetadataUniversalIdentifier: 'ac0f4f13-915f-4a49-b4f8-cf615d502d44',
  fields: [
    {
      universalIdentifier: 'ac0f4f13-915f-4a49-b4f8-cf615d502d44',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },

  ],
});
