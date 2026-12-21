# Gulf Minerals International Trading LLC

Standalone website, conditional Request for Quote wizard, Contact enquiry system, and Express API for **Gulf Minerals International Trading LLC** (North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman) — the Oman-based trading entity of Terra Axis Group.

## Commands

- `npm install` — Install dependencies (commit `package-lock.json` after first install).
- `npm run dev` — Start the Express server with Vite dev middleware on port 3000.
- `npm run test` — Run unit tests for conditional logic, packaging/Incoterms filtering, validation, file signature checks, reference generation, and idempotency.
- `npm run lint` — Type-check the codebase (`tsc --noEmit`).
- `npm run build` — Build the React client (`dist/`) and bundle the Express server (`dist/server.js`).
- `npm start` — Run the production server (`node dist/server.js`).

## Folder Map

- `src/config/company.ts` — Central company master data, public email (`info@gulfminerals.net`), Sohar address, `GROUP_SITE_URL`, and `showGroupWhatsApp` flag (default `false`).
- `src/data/products.ts` — Product portfolio (6 core commodities + Other Minerals custom supply).
- `src/data/quotationOptions.ts` — Shared RFQ options, packaging filters, Incoterms rules, and upload limits.
- `src/data/countries.ts` — Searchable country and dial-code list.
- `src/data/siteContent.ts` — Editable site copy, hero slides, workflow steps, China sourcing capabilities, and SEO metadata map.
- `src/pages/` — All application routes including conditional RFQ wizard (`/request-quote`) and Contact Us (`/contact-us`).
- `server/` — Express API routes, environment loader, reference generator, idempotency store, magic-byte file validator, HTML email templates, and Resend/SMTP email service.
- `tests/` — Automated unit tests using Node's built-in test runner via `tsx --test`.

## Configuration Notes

- Copy `.env.example` to `.env` for local or server deployments. Never commit `.env`.
- `ENQUIRY_RECIPIENT` is read **strictly on the server** and is never included in the frontend bundle.
- To change the parent group website URL, set `VITE_GROUP_SITE_URL` (client) and `GROUP_SITE_URL` (server).
- Before going live, confirm whether `https://terraaxisgroup.com` is the final group domain, configure `EMAIL_FROM` on a verified domain, and have the Privacy Policy and Terms drafts reviewed by a legal adviser.
