import { defineValidationRule, ruleExpression } from 'twenty-sdk/define';

import {
  LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead';

export default defineValidationRule({
  universalIdentifier: 'a9b8c7d6-e5f4-4321-8abc-1234567890ab',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  name: 'phone-required',
  description: 'Every lead has a phone number.',
  message: 'Phone is required.',
  errorFieldUniversalIdentifier: LEAD_PHONE_FIELD_UNIVERSAL_IDENTIFIER,
  expression: ruleExpression.isNonEmptyString(ruleExpression.field('phone')),
});
