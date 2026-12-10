import { defineView } from 'twenty-sdk/define';

import { SOURCE_ON_LEAD_FIELD_ID } from '../fields/source-on-lead.field';
import {
  LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead';

export default defineView({
  universalIdentifier: '1a77d9ae-46a0-42ac-9ccb-877b62298eea',
  name: 'lead-record-page-fields',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: 'FIELDS_WIDGET',
  icon: 'IconListDetails',
  position: 0,
  fields: [
    { universalIdentifier: '1403a34a-5546-4982-8c71-93db2963fa65', fieldMetadataUniversalIdentifier: LEAD_NAME_FIELD_UNIVERSAL_IDENTIFIER, position: 0, isVisible: true, size: 200 },
    { universalIdentifier: '29c4b452-6657-4a93-9d82-a4ec3a70b176', fieldMetadataUniversalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER, position: 1, isVisible: true, size: 200 },
    { universalIdentifier: '3ad5c563-7768-4ba4-ae93-b5fd4b81c287', fieldMetadataUniversalIdentifier: LEAD_COMPANY_FIELD_UNIVERSAL_IDENTIFIER, position: 2, isVisible: true, size: 200 },
    { universalIdentifier: '4be6d674-8879-4cb5-bf04-c60e5c92d398', fieldMetadataUniversalIdentifier: LEAD_COUNTRY_FIELD_UNIVERSAL_IDENTIFIER, position: 3, isVisible: true, size: 200 },
    { universalIdentifier: 'e1b6f8da-48fb-4b85-872f-d03546b8e7a1', fieldMetadataUniversalIdentifier: LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER, position: 4, isVisible: true, size: 200 },
    { universalIdentifier: '09552cc6-5f17-47ae-a250-5eb7cd7d9e3e', fieldMetadataUniversalIdentifier: SOURCE_ON_LEAD_FIELD_ID, position: 5, isVisible: true, size: 200 },
    { universalIdentifier: '78b31a3e-dfd7-4b4f-8dcd-0d109ca75a0b', fieldMetadataUniversalIdentifier: LEAD_STATUS_FIELD_UNIVERSAL_IDENTIFIER, position: 6, isVisible: true, size: 200 },
    { universalIdentifier: 'cb3d4204-2fbe-437a-b40e-34834458e424', fieldMetadataUniversalIdentifier: LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER, position: 7, isVisible: true, size: 200 },
    { universalIdentifier: '903b2bc9-ddce-410a-a459-1b53a1e728ed', fieldMetadataUniversalIdentifier: LEAD_MESSAGE_FIELD_UNIVERSAL_IDENTIFIER, position: 8, isVisible: true, size: 200 },
  ],
});
