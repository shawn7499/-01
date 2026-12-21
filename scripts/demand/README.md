# Procurement map

The site reads public snapshots from the `demand-data` branch of this repository. The API caches reads for five minutes and falls back to the bundled verified snapshots if the branch or network is unavailable. Collection never changes `main` or launches bids. The data branch disables Vercel deployments.

## Sources

- China: [Henan Government Procurement](https://zfcg.henan.gov.cn/henan/list2?bz=2&channelCode=0101&gglb=01&gglx=0&pageNo=1&pageSize=20), the first two public listing pages, refreshed hourly. This pilot is not nationwide; do not work around access denials on the CCGP national site.
- United States: [SAM.gov public extract](https://sam.gov/data-services/Contract%20Opportunities/datagov?privacy=Public), refreshed daily at 06:13 UTC (14:13 in Shanghai). Read a bounded prefix of the extract and select recent civilian solicitations. This is not a complete federal or state inventory.
- Location dots are approximate buyer areas or performance states, not geocoded project addresses. Missing deadlines remain unset. For the U.S. data, date-only deadlines should be checked in the official notice for time and time zone. Amendments and cancellations are authoritative only at the source.

## Operations

Run `python scripts/demand/collect.py --output .next/demand-test` to refresh a local test copy. Run or monitor **Refresh procurement map** in GitHub Actions. Failed sources retain the last successful snapshot and mark the run as failed. GitHub cron is best effort, not a real-time SLA; monitor the source timestamps, especially if the repo is inactive for an extended period.

## Reviewing community submissions

The site opens or copies a prefilled email. It does not submit to an unauthenticated database or claim an email was sent. Shawn reviews authenticity and obtains permission to publish. Edit `community.json` on `demand-data` as an array of approved public records. Required fields: `id` (unique), `kind` (`business` or `personal`), `country` (ISO 3166-1 alpha-2), `title`, `posted` (ISO date). Optional: `deadline` (ISO date), `summary` (approved public requirements), `region` (city/region), `point` (approximate longitude/latitude of that region). Do not place private addresses or contact details in this public file or its Git history. Approved leads route back to Shawn's business email.

## Business listing editor

`/listing-editor?mode=supply` and `/listing-editor?mode=demand` accept local drafts and create review emails; they never write public records. Verify that the sender represents the company. For updates, use the same reviewed record ID instead of overwriting anyone else's profile. For new supply records, publish the approved fields into `suppliers.json` (a JSON array) on the `demand-data` branch. Required supply fields: unique `id`, `company`, `country`, `city`, `products` (string array). Optional fields: `siteKind` (plant/warehouse/office), `region`, `website`, `source`.

Reviewed business demand additionally accepts `company` and `city`. To publish an expressly approved business address on either side, include `address` plus `publishAddress: true`. Include `locationSource` (public HTTPS evidence) and `streetPoint: [longitude, latitude]` only for a confirmed street location. No point is better than mislabeling a city centroid. For business contact information include only the approved `contactName`, `businessEmail`, and/or `businessPhone` plus `publishContact: true`. Do not commit `reviewEmail`, a full unredacted submission, personal/home addresses, or private contacts. The scheduled worker updates only government snapshot files.

U.S. public performance addresses are optionally matched to Census address ranges. Matches must be unique and agree on house number, state, and ZIP. Unavailable matches stay at regional precision and original street text stays searchable. An address-range match is not a building or entrance coordinate.
The API also recognizes a small, curated list of published VA campus map addresses when the notice itself specifies that performance address. These matches include their independent campus-map sources.

Search uses cross-language procurement keywords and ranking over indexed notices. It does not claim to crawl all global orders or use an LLM.
