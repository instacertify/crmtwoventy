import { defineValidationRule, ruleExpression } from 'twenty-sdk/define';

import {
  LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_UNIVERSAL_IDENTIFIER,
} from '../objects/lead';

const country = ruleExpression.lower(ruleExpression.field('country'));

export default defineValidationRule({
  universalIdentifier: 'b1e2c3d4-a5f6-4789-8abc-def012345678',
  objectUniversalIdentifier: LEAD_UNIVERSAL_IDENTIFIER,
  name: 'city-required-in-india',
  description: 'A lead in India includes a city.',
  message: 'City is required when the country is India.',
  errorFieldUniversalIdentifier: LEAD_CITY_FIELD_UNIVERSAL_IDENTIFIER,
  expression: ruleExpression.or(
    ruleExpression.not(
      ruleExpression.isIn(country, ['india', 'in', 'bharat', 'republic of india']),
    ),
    ruleExpression.isNonEmptyString(ruleExpression.field('city')),
  ),
});
