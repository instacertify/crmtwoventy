import { defineView } from 'twenty-sdk/define';

import {
  LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead';
import { SOURCE_ON_LEAD_FIELD_ID } from '../fields/source-on-lead.field';

export default defineView({
  universalIdentifier: 'a20867d2-c52e-496e-a8a2-3e242244fb1b',
  name: 'all-lead',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: 'TABLE',
  icon: 'IconTable',
  position: 0,
  fields: [
    {
      universalIdentifier: '9745dcda-faa4-46c4-9517-98596b2b1267',
      fieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'c3a1d8e0-4b27-4f61-9a55-1d0e6c7b8a90',
      fieldMetadataUniversalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: 'd4b2e9f1-5c38-4062-8b66-2e1f7d8c9b01',
      fieldMetadataUniversalIdentifier: LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'e5c3fa02-6d49-4173-9c77-3f208e9dac12',
      fieldMetadataUniversalIdentifier: LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: 'f6d40b13-7e5a-4284-ad88-40319faebd23',
      fieldMetadataUniversalIdentifier: LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 140,
    },
    {
      universalIdentifier: '07e51c24-8f6b-4395-be99-51420abfce34',
      fieldMetadataUniversalIdentifier: SOURCE_ON_LEAD_FIELD_ID,
      position: 5,
      isVisible: true,
      size: 160,
    },
    {
      universalIdentifier: '51db9972-96bb-4e19-8649-88d1ca032889',
      fieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 130,
    },
  ],
});
