import { defineObject, FieldType } from 'twenty-sdk/define';

export const LEAD_UNIVERSAL_IDENTIFIER = 'fd593fdc-f2bf-4061-ad21-d01bcccbd948';

export const LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '540185e9-f5de-4404-8d53-14d69cd33d21';

export const LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER =
  '7c1a0e2b-4d55-4a1e-9c31-0b6e8f2a11a1';

export const LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER =
  '2e8b6c44-91f0-4d2a-b7e5-3a1c9d0f66b2';

export const LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER =
  '9a4d1f70-c3e8-4b16-8d55-e2f7a0b33c44';

export const LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER =
  '5b7e2a91-0d64-4f83-a1c6-88d4e9f012ab';

export const LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER =
  '1f6c3d28-7a90-4e5b-b2d4-66c8a1e0f359';

export const LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER =
  '8d0a5c73-2b14-4f96-9e71-c3a4b8d27e60';

export const LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER =
  '4c9e1b82-6f30-4a57-8d12-b7e5c0a39f18';

enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  QUOTED = 'QUOTED',
  WON = 'WON',
  LOST = 'LOST',
}

export default defineObject({
  universalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  nameSingular: 'lead',
  namePlural: 'leads',
  labelSingular: 'Lead',
  labelPlural: 'Leads',
  description: 'A person who asked Instacertify for help.',
  icon: 'IconUser',
  labelIdentifierFieldMetadataUniversalIdentifier:
    LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'The person to call back.',
      icon: 'IconUser',
    },
    {
      universalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'phone',
      label: 'Phone',
      description: 'At least 8 digits.',
      icon: 'IconPhone',
    },
    {
      universalIdentifier: LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'companyName',
      label: 'Company',
      icon: 'IconBuilding',
    },
    {
      universalIdentifier: LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'country',
      label: 'Country',
      icon: 'IconWorld',
    },
    {
      universalIdentifier: LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'city',
      label: 'City',
      description: 'Required when the country is India.',
      icon: 'IconMapPin',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'email',
      label: 'Email',
      icon: 'IconMail',
      isNullable: true,
    },
    {
      universalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.SELECT,
      name: 'status',
      label: 'Status',
      icon: 'IconProgress',
      defaultValue: `'${LeadStatus.NEW}'`,
      options: [
        { value: LeadStatus.NEW, label: 'New', position: 0, color: 'sky' },
        { value: LeadStatus.CONTACTED, label: 'Contacted', position: 1, color: 'blue' },
        { value: LeadStatus.QUALIFIED, label: 'Qualified', position: 2, color: 'turquoise' },
        { value: LeadStatus.QUOTED, label: 'Quoted', position: 3, color: 'orange' },
        { value: LeadStatus.WON, label: 'Won', position: 4, color: 'green' },
        { value: LeadStatus.LOST, label: 'Lost', position: 5, color: 'red' },
      ],
    },
    {
      universalIdentifier: LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'message',
      label: 'Message',
      icon: 'IconNotes',
      isNullable: true,
    },
  ],
});
