import { defineFrontComponent } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

const CapturePage = () => (
  <section style={{ padding: 32, maxWidth: 720, fontFamily: 'inherit' }}>
    <h1 style={{ margin: '0 0 8px', fontSize: 28 }}>{APP_DISPLAY_NAME}</h1>
    <p style={{ margin: '0 0 16px', lineHeight: 1.5 }}>
      Leads land in Twenty. Open Leads for the people who asked for help, and Lead sources for the channel they came from.
    </p>
    <p style={{ margin: 0, lineHeight: 1.5 }}>
      Website, IndiaMART, Google Ads, Google search, phone calls and consultants are already there. Add another source as a new record. A lead stores name, phone, company and country. City is required when the country is India.
    </p>
  </section>
);

export default defineFrontComponent({
  universalIdentifier: MAIN_PAGE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'capture',
  description: 'Instacertify lead capture',
  component: CapturePage,
});
