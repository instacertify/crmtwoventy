import { defineField, FieldType, RelationType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CUSTOMER_ON_DRIVEITEM_FIELD_ID, DRIVEITEMS_ON_COMPANY_FIELD_ID } from './customer-on-drive-item.field';

export default defineField({
  universalIdentifier: DRIVEITEMS_ON_COMPANY_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'driveItems',
  label: 'Customer drive',
  icon: 'IconFolderOpen',
  relationTargetObjectMetadataUniversalIdentifier: '7243a860-f6d4-4bd7-a98a-1be6e2f60f6f',
  relationTargetFieldMetadataUniversalIdentifier: CUSTOMER_ON_DRIVEITEM_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
