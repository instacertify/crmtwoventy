import { defineObject, FieldType } from 'twenty-sdk/define';

export const DOCUMENTREQUIREMENT_UNIVERSAL_IDENTIFIER = 'f487923e-dd22-4b5f-a71a-79f070dd1874';

export default defineObject({
  universalIdentifier: 'f487923e-dd22-4b5f-a71a-79f070dd1874',
  nameSingular: 'documentRequirement',
  namePlural: 'documentRequirements',
  labelSingular: 'Document requirement',
  labelPlural: 'Document library',
  description: 'A document a certification needs from the customer.',
  icon: 'IconFolder',
  labelIdentifierFieldMetadataUniversalIdentifier: '7cec5239-b3f9-41a1-9378-e589a4a18bb5',
  fields: [
    {
      universalIdentifier: '7cec5239-b3f9-41a1-9378-e589a4a18bb5',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '984cc42e-aac7-46f2-a399-b432cf9f22c5',
      type: FieldType.TEXT,
      name: 'service',
      label: 'Service',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
