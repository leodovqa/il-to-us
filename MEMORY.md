# IL to US (`il-to-us`) — Persistent Project Memory & Roadmap (`MEMORY.md`)

> Single source of truth for completed milestones, pending work, and future upgrades.

## 1. Completed Milestones
- [x] **IMOH Framework Bootstrap (`v0.1.0`)**: Wired `il-to-us` to `D:\IMOH` rules, CI/secret/SemVer checks, and GitHub Actions.
- [x] **Verified Late-2026/2027 Data, Tax Engine & Safe-City Expansion (`v1.2.0`)**:
  - Replaced flat `21% + state%` simulator with shared `client/src/utils/tax2026.js` (2026 IRS MFJ $32,200 std. deduction, $2,200×2 Child Tax Credit, FICA, OH 2.75% + local city tax, PA 3.07% + EIT, GA 4.99% with $30K deduction, IN 2.95% / 2.90% in 2027 + 1.10% Hamilton County, NC 3.99%, NH/TX 0%, USD/ILS 3.33).
  - Added verified **Merrimack / Londonderry, NH (0% income & sales tax, Boston Children's #4)** and **Cary / Apex, NC (3.99% RTP tech, Duke Children's)**; tagged TX (`houston`, `dallas`) as high-weather-risk reference only.
  - Unified `cranberry-township` across `locations` and `niche_db_places`, fixed DV fees (`$565`), car budget contradiction, Hershey crime label, 2026 DV Lottery pause warning, CHIPRA states, and forced fresh DB export on `npm run build`.
  - Added transparent 7-goal weighted Relocation Fit Score, `tests/TEST_PLAN.md`, and `tests/test_data_integrity.py`.

## 2. Pending & Roadmap
- [ ] Monitor DV-2027/DV-2028 official Department of State registration & processing updates.
