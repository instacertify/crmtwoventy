import { defineObject, FieldType } from 'twenty-sdk/define';

export const WORKLOG_UNIVERSAL_IDENTIFIER = 'e4de2f9b-a79c-4f4c-a4fa-564bb8043b45';

export default defineObject({
  universalIdentifier: 'e4de2f9b-a79c-4f4c-a4fa-564bb8043b45',
  nameSingular: 'workLog',
  namePlural: 'workLogs',
  labelSingular: 'Work log',
  labelPlural: 'Work logs',
  description: 'What was done in a project room. It stays on that customer.',
  icon: 'IconNotes',
  labelIdentifierFieldMetadataUniversalIdentifier: '99a9a059-5af2-4218-b640-fbe4707b11b9',
  fields: [
    {
      universalIdentifier: '99a9a059-5af2-4218-b640-fbe4707b11b9',
      type: FieldType.TEXT,
      name: 'name',
      label: 'What was done',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '5fbae31a-286c-4fcf-b5aa-54d1ce4c3628',
      type: FieldType.DATE,
      name: 'doneOn',
      label: 'Done on',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
