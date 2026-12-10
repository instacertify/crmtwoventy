import { defineObject, FieldType } from 'twenty-sdk/define';

export const LABOFFER_UNIVERSAL_IDENTIFIER = '474a0567-5fa3-453d-9a9b-cdeaadece31c';

export default defineObject({
  universalIdentifier: '474a0567-5fa3-453d-9a9b-cdeaadece31c',
  nameSingular: 'labOffer',
  namePlural: 'labOffers',
  labelSingular: 'Lab offer',
  labelPlural: 'Lab offers',
  description: 'A lab price for one test. The lower INR offer is marked as the better price.',
  icon: 'IconTag',
  labelIdentifierFieldMetadataUniversalIdentifier: 'b8f6f211-5856-4fe4-9a72-95b3fb99a8d0',
  fields: [
    {
      universalIdentifier: 'b8f6f211-5856-4fe4-9a72-95b3fb99a8d0',
      type: FieldType.TEXT,
      name: 'name',
      label: 'Test',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '8d20c621-8d7a-4a26-9a6d-f024ca53fcb2',
      type: FieldType.TEXT,
      name: 'currencyCode',
      label: 'Currency',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '04d40b83-45bf-4d85-8ef1-f8bb8f6a6913',
      type: FieldType.NUMBER,
      name: 'price',
      label: 'Price',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'acb217f1-0237-4ffd-8adc-eb4c8022aab4',
      type: FieldType.NUMBER,
      name: 'priceInr',
      label: 'Price INR',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: '3b9a5259-f601-4d87-88da-80cbe9cee123',
      type: FieldType.NUMBER,
      name: 'tatDays',
      label: 'TAT days',
      icon: 'IconAbc',
    },
    {
      universalIdentifier: 'bd8c17f4-3e0f-446c-a0b1-0e3ad58dac59',
      type: FieldType.BOOLEAN,
      name: 'isBetterPrice',
      label: 'Better price',
      icon: 'IconAbc',
    },
  ],
});
