import { defineObject, FieldType } from 'twenty-sdk/define';

export const DRIVEITEM_UNIVERSAL_IDENTIFIER = '7243a860-f6d4-4bd7-a98a-1be6e2f60f6f';

export default defineObject({
  universalIdentifier: '7243a860-f6d4-4bd7-a98a-1be6e2f60f6f',
  nameSingular: 'driveItem',
  namePlural: 'driveItems',
  labelSingular: 'Drive item',
  labelPlural: 'Customer drive',
  description: 'A file, credential, or document kept on the customer. A renewal date shows what is due.',
  icon: 'IconFolderOpen',
  labelIdentifierFieldMetadataUniversalIdentifier: 'b01ab1c3-490c-4aa5-9eda-ebee5c8fa635',
  fields: [
    {
      universalIdentifier: 'b01ab1c3-490c-4aa5-9eda-ebee5c8fa635',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '3874bf6c-b6e1-47e6-986a-356f22464d41',
      type: FieldType.SELECT,
      name: 'kind',
      label: 'Kind',
      icon: 'IconAbc',
      defaultValue: "'FILE'",
      options: [
        { value: 'FILE', label: 'File', position: 0, color: 'sky' },
        { value: 'CREDENTIAL', label: 'Credential', position: 1, color: 'blue' },
        { value: 'DOCUMENT', label: 'Document', position: 2, color: 'orange' },
      ],
    },
    {
      universalIdentifier: 'd0899b97-0446-4031-8f39-921019b9e2ba',
      type: FieldType.DATE,
      name: 'renewalOn',
      label: 'Renewal on',
      icon: 'IconAbc',
      isNullable: true,
    },
    {
      universalIdentifier: '80981fe4-2f67-4b00-8be1-f62ba0bc3bc7',
      type: FieldType.TEXT,
      name: 'secretNote',
      label: 'Secret note',
      icon: 'IconAbc',
      isNullable: true,
    },
  ],
});
