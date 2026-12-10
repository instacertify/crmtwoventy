import {
  defineField,
  FieldType,
  OnDeleteAction,
  RelationType,
} from 'twenty-sdk/define';

import { LEAD_UNIVERSAL_IDENTIFIER } from '../objects/lead';
import { LEAD_SOURCE_UNIVERSAL_IDENTIFIER } from '../objects/lead-source';

export const SOURCE_ON_LEAD_FIELD_ID = '6a2f8d10-5c47-4e9b-a3d1-9f0c2b7e4a55';
export const LEADS_ON_SOURCE_FIELD_ID = '3e7b1c90-8a24-4d56-b0f3-1c5a9e2d7b08';

export default defineField({
  universalIdentifier: SOURCE_ON_LEAD_FIELD_ID,
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  type: FieldType.RELATION,
  name: 'source',
  label: 'Source',
  description: 'The channel this lead came from.',
  icon: 'IconRoute',
  isNullable: true,
  relationTargetObjectMetadataUniversalIdentifier: LEAD_SOURCE_UNIVERSAL_IDENTIFIER,
  relationTargetFieldMetadataUniversalIdentifier: LEADS_ON_SOURCE_FIELD_ID,
  universalSettings: {
    relationType: RelationType.MANY_TO_ONE,
    onDelete: OnDeleteAction.SET_NULL,
  },
});
