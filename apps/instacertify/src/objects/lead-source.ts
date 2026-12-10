import { defineObject, FieldType } from 'twenty-sdk/define';

export const LEAD_SOURCE_UNIVERSAL_IDENTIFIER =
  '1c2d2adb-c20a-4691-8ab2-f8bd6ec1398f';

export const LEAD_SOURCE_NAME_FIELD_UNIVERSAL_IDENTIFIER =
  '5435f376-f9bd-45a5-82a5-679ec5c4409c';

export default defineObject({
  universalIdentifier: LEAD_SOURCE_UNIVERSAL_IDENTIFIER,
  nameSingular: 'leadSource',
  namePlural: 'leadSources',
  labelSingular: 'Lead source',
  labelPlural: 'Lead sources',
  description: 'Where a lead came from. Add a source when a new channel appears.',
  icon: 'IconRoute',
  labelIdentifierFieldMetadataUniversalIdentifier:
    LEAD_SOURCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: LEAD_SOURCE_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'name',
      label: 'Name',
      description: 'Website, IndiaMART, Google Ads, or a source you add.',
      icon: 'IconAbc',
    },
  ],
});
