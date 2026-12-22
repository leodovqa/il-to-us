# Test Plan — IL-to-US Relocation Hub (`v1.2.0`)

## 1. Scope & Relocation Goals Verified
All checks confirm the application reflects **verified late-2026 / 2027 data** for a family of 4 relocating from Israel to the US (1 child with Type 1 Diabetes):
1. Strong public schools & high schools (A- to A+)
2. High-tech & flexible spouse job markets
3. Low-to-0% combined state + local income tax
4. Accessible rent & median buy prices for a family of 4
5. Top-tier pediatric T1D hospitals & Omnipod 5 / FreeStyle Libre access
6. Low crime & safe family suburbs
7. No coastal hurricanes, wildfire zones, or unstable ERCOT power grids (TX marked high-risk reference only)

## 2. Automated Regression Suite (`tests/test_data_integrity.py`)
- **Static JSON Health**: All 7 bundles in `client/public/data/` parse cleanly and contain records.
- **Ohio 2026 Flat Tax Check**: Zero Ohio entries use stale `3.5%`; all use `2.75%` state tax + exact local municipal tax (Mason `1.12%`, Perrysburg `1.50%`, Madeira `1.00%`, Mariemont `1.25%`, Beachwood `2.00%`, Powell `2.00%`).
- **Pennsylvania Local EIT Check**: All PA entries have `3.07%` state tax + Act 32 local EIT (`1.0%` Cranberry/Hampton/Hershey, `1.3%` Upper St. Clair).
- **Cross-Page Consistency**: `cranberry-township` matches between `locations.json` and `niche-db.json` (rent `$2,130–$2,750`, monthly `$5,350–$6,300`, combined tax `4.07%`).
- **New Safe Low/0%-Tax Cities**: `merrimack-nh` (`0%` tax) and `cary-nc` (`3.99%` tax) exist in both `locations.json` and `niche-db.json`.
- **Budget & Fee Accuracy**: DV immigration fees sum to `$565` (`$330 + $235`), no `$26K/car` contradiction on 2-car budget, and capital USD reflects Dec 2026 exchange rate (~`3.33` ILS/USD).
- **2026 IRS Tax Engine Unit Check**: Imports `client/src/utils/tax2026.js` in Node and verifies exact outputs for MFJ + 2 kids (`$120K` NH federal+FICA ≈ `$14,820`, `$100K` GA state tax = `$3,493`, `$100K` Mason OH = `$3,154`).
- **Hershey & Indiana Accuracy**: Hershey crime label avoids unverified Niche `A` grade; Indiana notes Jan 1, 2027 `2.90%` rate and no CHIPRA child waiver.

## 3. Live API & Container Checks
- `GET http://localhost:3001/api/health` -> HTTP 200 (`ok: true`)
- `GET http://localhost:3001/api/overview` -> HTTP 200 (`landingBudgetTotals` present, `11` locations)
- `GET http://localhost:3001/api/locations` -> HTTP 200 (`11` locations incl. `merrimack-nh`, `cary-nc`)
- `GET http://localhost:3001/api/niche-db` -> HTTP 200 (`12` places incl. `merrimack-nh`, `cary-nc`)
- `GET http://localhost:3001/api/visas`, `/api/diabetes`, `/api/practical`, `/api/stories` -> HTTP 200
- `GET http://localhost:5178/` -> HTTP 200

## 4. Desktop & Mobile Visual QA Gate
- **Desktop (`1440x900`)**: Zero console/page errors across all 7 routes (`/`, `/locations`, `/niche-db`, `/visas`, `/diabetes`, `/practical`, `/stories`); Diff table sorts & expands; Niche DB filters by state (`NH`, `NC`, `PA`, `OH`, `MI`, `WI`) & low-tax (`≤4.1%`); modal dossier opens/closes cleanly.
- **Mobile (`375x812`, `390x844`, `360x800`)**: Zero horizontal overflow (`scrollWidth <= innerWidth`), cards and buttons unclipped, mobile navigation drawer opens and closes cleanly.
