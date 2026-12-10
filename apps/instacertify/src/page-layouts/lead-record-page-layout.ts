import { definePageLayout, PageLayoutTabLayoutMode, PageLayoutType } from 'twenty-sdk/define';

export default definePageLayout({
  universalIdentifier: 'e4176a2d-a6cb-43fd-a3d1-27d099b60208',
  name: 'Default Lead Layout',
  type: PageLayoutType.RECORD_PAGE,
  objectUniversalIdentifier: 'fd593fdc-f2bf-4061-ad21-d01bcccbd948',
  tabs: [
    {
      universalIdentifier: 'd341e033-a073-4709-932d-427c9d4a6b88',
      title: 'Home',
      position: 10,
      icon: 'IconHome',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: '5b28518a-ea29-4785-af0b-b66980f421be',
          title: 'Fields',
          type: 'FIELDS',
          configuration: {
            configurationType: 'FIELDS',
            viewUniversalIdentifier: '1a77d9ae-46a0-42ac-9ccb-877b62298eea',
          },
        },
      ],
    },
    {
      universalIdentifier: '6d0d55d8-d5bf-4e30-855c-0b52cc5a9be4',
      title: 'Timeline',
      position: 20,
      icon: 'IconTimelineEvent',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: '5283d95c-aaa2-4e03-8bb7-855c2738b942',
          title: 'Timeline',
          type: 'TIMELINE',
          configuration: {
            configurationType: 'TIMELINE',
          },
        },
      ],
    },
  ],
});
