import {
  defineField,
  FieldType,
  RelationType,
} from 'twenty-sdk/define';

import {
  LEADS_ON_SOURCE_FIELD_ID,
  SOURCE_ON_LEAD_FIELD_ID,
} from './source-on-lead.field';
import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead';
import { LEAD_SOURCE_UNIVERSAL_IDENTIFIER } from '../objects/lead-source';

export default defineField({
  universalIdentifier: LEADS_ON_SOURCE_FIELD_ID,
  objectUniversalIdentifier: LEAD_SOURCE_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'leads',
  label: 'Leads',
  icon: 'IconUsers',
  relationTargetObjectMetadataUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: SOURCE_ON_LEAD_FIELD_ID,
  universalSettings: {
    relationType: RelationType.ONE_TO_MANY,
  },
});
