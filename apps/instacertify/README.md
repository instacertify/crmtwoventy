# Instacertify

Lead capture for the Instacertify workspace on Twenty. The Twenty image itself is not modified.

## Features

- Lead sources start as Website, IndiaMART, Google Ads, Google search, Phone calls and Consultants. Add another by creating a Lead source record.
- A lead stores name, phone, company and country. City is required when the country is India.
- `POST /s/leads` accepts a lead from the website. Send `Authorization: Bearer` with a Twenty API key. The body is `name`, `phone`, `companyName`, `country`, and `city` when the country is India. `source` defaults to Website. Phone needs at least 8 digits.
- Customers are Twenty companies. Quotations, test requests, document requests, the drive, and project rooms all point at that company.
- The quotation library is editable. A quotation can mix currencies and keeps its total in INR. The customer opens `/s/customer-quote?token=` to approve or decline. The internal note is not on that page.
- Labs price the same test. The lower INR offer is marked Better price. A test request keeps sold INR and purchase INR. `/s/sample-trace?code=` shows the stage and not the prices.
- Document requests share `/s/customer-documents?token=`. The customer can send a note until the set is frozen. The internal note is not on that page.
- The customer drive stores a renewal date. Project rooms keep a work log of what was done.

## Getting started

Setup instructions live in [SETUP.md](SETUP.md).

## Publishing

The `Publish` workflow (`.github/workflows/publish.yml`) publishes to npm with
provenance using
[npm trusted publishing](https://docs.npmjs.com/trusted-publishers).

### One-time setup

On npmjs.com, register this repository as a trusted publisher for the package.
Select `publish.yml` as the workflow.

### Release a version

1. Bump the version in `package.json`.
2. Push the matching version tag, or run `Publish` manually from the Actions
   tab:

   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

Publishing with provenance is also how you prove ownership when claiming your
app in a Twenty marketplace.

## Changelog

Notable changes are documented in [CHANGELOG.md](CHANGELOG.md).

## Learn more

- [Twenty Apps documentation](https://docs.twenty.com/developers/extend/apps/getting-started/quick-start)
- [Twenty CLI reference](https://docs.twenty.com/developers/extend/apps/operations/cli)
- [Discord](https://discord.gg/cx5n4Jzs57)
