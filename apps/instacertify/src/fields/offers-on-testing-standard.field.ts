import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { STANDARD_ON_LABOFFER_FIELD_ID, OFFERS_ON_TESTINGSTANDARD_FIELD_ID } from './standard-on-lab-offer.field';

export default defineField({
  universalIdentifier: OFFERS_ON_TESTINGSTANDARD_FIELD_ID,
  objectUniversalIdentifier: '9650e8f1-ad73-4da2-b5a1-a4313d4e6ef5',
  type: FieldType.RELATION,
  name: 'offers',
  label: 'Offers',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '474a0567-5fa3-453d-9a9b-cdeaadece31c',
  relationTargetFieldMetadataUniversalIdentifier: STANDARD_ON_LABOFFER_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
