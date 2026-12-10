import { defineField, FieldType, RelationType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { CUSTOMER_ON_QUOTATION_FIELD_ID, QUOTATIONS_ON_COMPANY_FIELD_ID } from './customer-on-quotation.field';

export default defineField({
  universalIdentifier: QUOTATIONS_ON_COMPANY_FIELD_ID,
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.RELATION,
  name: 'quotations',
  label: 'Quotations',
  icon: 'IconFileInvoice',
  relationTargetObjectMetadataUniversalIdentifier: 'fb5a422d-0a63-4273-ace6-0fb8ae5f2192',
  relationTargetFieldMetadataUniversalIdentifier: CUSTOMER_ON_QUOTATION_FIELD_ID,
  universalSettings: { relationType: RelationType.ONE_TO_MANY },
});
