import { defineField, FieldType, RelationType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CUSTOMER_ON_PROJECTROOM_FIELD_ID, PROJECTROOMS_ON_COMPANY_FIELD_ID } from './customer-on-project-room.field';

export default defineField({
  universalIdentifier: PROJECTROOMS_ON_COMPANY_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'projectRooms',
  label: 'Project rooms',
  icon: 'IconBriefcase',
  relationTargetObjectMetadataUniversalIdentifier: '28ad1be6-dd38-481b-b5dc-4245c1d71fba',
  relationTargetFieldMetadataUniversalIdentifier: CUSTOMER_ON_PROJECTROOM_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
