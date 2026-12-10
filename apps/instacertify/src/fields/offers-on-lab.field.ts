import { defineField, FieldType, RelationType } from 'twenty-sdk/define';

import { LAB_ON_LABOFFER_FIELD_ID, OFFERS_ON_LAB_FIELD_ID } from './lab-on-lab-offer.field';

export default defineField({
  universalIdentifier: OFFERS_ON_LAB_FIELD_ID,
  objectUniversalIdentifier: '49549266-8677-4dd0-af74-0a12671efbcf',
  type: FieldType.RELATION,
  name: 'offers',
  label: 'Offers',
  icon: 'IconList',
  relationTargetObjectMetadataUniversalIdentifier: '474a0567-5fa3-453d-9a9b-cdeaadece31c',
  relationTargetFieldMetadataUniversalIdentifier: LAB_ON_LABOFFER_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
