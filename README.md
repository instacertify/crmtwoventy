# Instacertify CRM

Instacertify CRM captures a lead, quotes it, and keeps the consulting, testing and certification work on that customer's profile.

It follows the shape of [Twenty](https://github.com/twentyhq/twenty): a person, a company, an opportunity, work, and files. Twenty's core is not imported or patched. Instacertify's own objects — lead sources, the quotation library, lab prices, test requests, document requests, and Zoho proformas — live in this application. Changing them does not require editing Twenty.

## Environments

Development, staging and production do not share a database or a secret.

| | Development | Staging | Production |
| --- | --- | --- | --- |
| Command | `npm run dev` | `APP_ENV=staging npm run start:staging` | `npm run start:production` |
| Database | `data/development/crm.sqlite` | `data/staging/crm.sqlite` | `data/production/crm.sqlite` |
| Secrets | Local defaults | Required | Required, and tests run first |

Copy `env/development.example`, `env/staging.example` or `env/production.example` when you want to override a value. The screen shows which environment is open.

`npm run start:production` runs the automated tests before the server starts. Do not deploy a build that has not passed `npm test`.

## Schema changes

Each feature has its own file in `migrations/`. Add a new file for a new change. Do not edit a migration that has already been applied. The app applies pending files on startup and records them in `schema_migrations`.

## Run it

```bash
npm install
npm test
npm run seed
npm run dev
```

Open http://localhost:3000.

Development sign-in, after seeding:

- Admin — `admin@instacertify.test` / `Instacertify-Admin-1` (can download everything)
- Operations — `ops@instacertify.test` / `Instacertify-Ops-1` (sales and delivery; downloads need an admin grant)

The website API key is written to `data/development/inbound-api-key.txt`. That folder is not committed.

## What the desk covers

- Lead sources start as website, IndiaMART, Google Ads, Google search, phone calls and consultants. Add another when you need it.
- A lead stores name, phone, company and country. City is required when the country is India.
- The website posts to `POST /api/v1/leads` with `Authorization: Bearer <key>`.
- The quotation library is editable. A quotation copies a format, then keeps its own wording. Professional fees, government fees and laboratory testing are separate. Books stay in INR. A quotation can be presented in another currency, and lines can mix currencies. The rate on a draft is the weekly rate, and it stays fixed once the quotation is shared.
- The customer link approves or declines the quotation. Internal notes are not on that page.
- An approved quotation opens project rooms (consulting, testing, certification, registration). Work written in a room stays on the customer.
- The customer drive stores files and credentials. Credentials are encrypted. A renewal date shows on Renewals.
- The lab library prices the same test at more than one lab and marks the lower INR price. Allocating a lab creates a test request.
- The customer can fill product details from a link that does not show purchase or selling prices.
- Sample stages, in order: TRF generated, sample dispatched by customer, received at our facility, dispatched to lab, testing started, testing in progress, draft available, draft shared, draft approved, report printed, report uploaded. The report is filed on the customer. Sold price and purchase price stay on the request so the margin is visible.
- An 8mm label carries the logo, a QR code and the trace code. Scanning it shows the public journey, not the prices.
- Certification documents come from a library. The customer link accepts uploads only. A wrong file can be deleted until the set is frozen. A frozen set stays on the profile.
- Pushing an approved quotation builds a Zoho Books proforma and maps the customer. Without Zoho keys the payload is saved and marked pending. It is not reported as sent. Sales are approved quotations. Receivables are open invoice balances.
- Admins download full CSV exports. Everyone else needs download permission. Adding a user is a form on Users.

## Zoho and the Instacertify site

Set these in the environment, not in the database:

- `INSTACERTIFY_API_BASE_URL`, `INSTACERTIFY_API_KEY`
- `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_REFRESH_TOKEN`, `ZOHO_ORG_ID`
- `ZOHO_ACCOUNTS_URL` defaults to `https://accounts.zoho.in`
- `ZOHO_API_BASE` defaults to `https://www.zohoapis.in/books/v3`
- `LEAD_CORS_ORIGIN` should be `https://instacertify.com` in production

Weekly rates come from Frankfurter when you press **Update weekly rates**. If that service is unreachable, enter the INR value of one unit by hand.
