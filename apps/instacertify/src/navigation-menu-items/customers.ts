import { defineNavigationMenuItem, NavigationMenuItemType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

export default defineNavigationMenuItem({
  universalIdentifier: '59f0426d-0aa9-4be8-a503-6dad16963423',
  name: 'customers',
  icon: 'IconBuilding',
  position: 2,
  type: NavigationMenuItemType.OBJECT,
  targetObjectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
});
