import { defineObject, FieldType } from 'twenty-sdk/define';

export const PROJECTROOM_UNIVERSAL_IDENTIFIER = '28ad1be6-dd38-481b-b5dc-4245c1d71fba';

export default defineObject({
  universalIdentifier: '28ad1be6-dd38-481b-b5dc-4245c1d71fba',
  nameSingular: 'projectRoom',
  namePlural: 'projectRooms',
  labelSingular: 'Project room',
  labelPlural: 'Project rooms',
  description: 'Work for one customer, split by consulting, testing, certification, or registration.',
  icon: 'IconBriefcase',
  labelIdentifierFieldMetadataUniversalIdentifier: 'd13e100b-5f16-4885-91c6-09cf405ecd5c',
  fields: [
    {
      universalIdentifier: 'd13e100b-5f16-4885-91c6-09cf405ecd5c',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'af477eb1-99bf-4189-9263-486ba06ee12a',
      type: FieldType.SELECT,
      name: 'category',
      label: 'Category',
      icon: 'IconAbc',
      defaultValue: "'CONSULTING'",
      options: [
        { value: 'CONSULTING', label: 'Consulting', position: 0, color: 'sky' },
        { value: 'TESTING', label: 'Testing', position: 1, color: 'blue' },
        { value: 'CERTIFICATION', label: 'Certification', position: 2, color: 'orange' },
        { value: 'REGISTRATION', label: 'Registration', position: 3, color: 'green' },
      ],
    },
    {
      universalIdentifier: '8aba75a9-cc15-4f93-bb00-edab849fbeaa',
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconAbc',
      defaultValue: "'OPEN'",
      options: [
        { value: 'OPEN', label: 'Open', position: 0, color: 'sky' },
        { value: 'IN_PROGRESS', label: 'In progress', position: 1, color: 'blue' },
        { value: 'COMPLETED', label: 'Completed', position: 2, color: 'orange' },
      ],
    },
  ],
});
