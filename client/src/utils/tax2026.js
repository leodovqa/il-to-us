/**
 * Verified Late-2026 / 2027 US Tax, Currency & 7-Goal Relocation Fit Engine
 * Single source of truth for LocationsPage, NicheDbPage, OverviewPage, and PracticalPage.
 *
 * Sources:
 * - IRS 2026 Tax Brackets & Standard Deduction (MFJ: $32,200; Child Tax Credit: $2,200/child under 17)
 * - SSA 2026 Social Security wage base ($176,100 approx.) & Medicare (1.45% + 0.9% > $250K MFJ)
 * - Ohio HB 96 (2026): 0% up to $26,050, flat 2.75% above + municipal income tax (RITA / local)
 * - Pennsylvania DOR: 3.07% flat state + Act 32 local EIT
 * - Georgia DOR (2026): 4.99% flat state with $30,000 MFJ standard deduction
 * - Indiana DOR: 2.95% flat state in 2026 (2.90% in 2027) + Hamilton County 1.10% LIT
 * - North Carolina DOR (2026): 3.99% flat state with $25,500 MFJ standard deduction (0% local)
 * - New Hampshire / Texas / Tennessee / Florida: 0% state & local earned income tax
 * - Michigan Treasury (2026): 4.25% flat state (4 personal exemptions ~$5,600 x 4)
 * - Wisconsin DOR (2026 MFJ brackets): 3.50% / 4.40% / 5.30% / 7.65%
 * - New Jersey Division of Taxation: progressive MFJ brackets
 * - USD/ILS exchange rate (Dec 2026): ~3.33 ILS per 1 USD (range 3.22–3.40)
 */

export const USD_ILS_RATE = 3.33;

export const IRS_2026_MFJ_STD_DEDUCTION = 32200;
export const IRS_2026_CTC_PER_CHILD = 2200;
export const IRS_2026_CTC_PHASEOUT_MFJ = 400000;
export const FICA_2026_SS_WAGE_BASE = 176100;

const IRS_2026_MFJ_BRACKETS = [
  { upTo: 24800, rate: 0.10 },
  { upTo: 100800, rate: 0.12 },
  { upTo: 211400, rate: 0.22 },
  { upTo: 403550, rate: 0.24 },
  { upTo: 512450, rate: 0.32 },
  { upTo: 768700, rate: 0.35 },
  { upTo: Infinity, rate: 0.37 },
];

const WI_2026_MFJ_BRACKETS = [
  { upTo: 20150, rate: 0.035 },
  { upTo: 69260, rate: 0.044 },
  { upTo: 443630, rate: 0.053 },
  { upTo: Infinity, rate: 0.0765 },
];

const NJ_MFJ_BRACKETS = [
  { upTo: 20000, rate: 0.014 },
  { upTo: 50000, rate: 0.0175 },
  { upTo: 70000, rate: 0.0245 },
  { upTo: 80000, rate: 0.035 },
  { upTo: 150000, rate: 0.05525 },
  { upTo: 500000, rate: 0.0637 },
  { upTo: Infinity, rate: 0.0897 },
];

function calcProgressiveTax(taxable, brackets) {
  let remaining = Math.max(0, taxable);
  let prevCap = 0;
  let tax = 0;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const span = b.upTo === Infinity ? remaining : Math.min(remaining, b.upTo - prevCap);
    tax += span * b.rate;
    remaining -= span;
    prevCap = b.upTo;
  }
  return tax;
}

export function calcFederalIncomeTax2026(grossAnnual, children = 2) {
  const gross = Math.max(0, Number(grossAnnual) || 0);
  const taxable = Math.max(0, gross - IRS_2026_MFJ_STD_DEDUCTION);
  const rawTax = calcProgressiveTax(taxable, IRS_2026_MFJ_BRACKETS);
  let ctc = Math.max(0, children) * IRS_2026_CTC_PER_CHILD;
  if (gross > IRS_2026_CTC_PHASEOUT_MFJ) {
    const steps = Math.ceil((gross - IRS_2026_CTC_PHASEOUT_MFJ) / 1000);
    ctc = Math.max(0, ctc - steps * 50);
  }
  return Math.max(0, Math.round(rawTax - ctc));
}

export function calcFica2026(grossAnnual) {
  const gross = Math.max(0, Number(grossAnnual) || 0);
  const ss = Math.min(gross, FICA_2026_SS_WAGE_BASE) * 0.062;
  const medBase = gross * 0.0145;
  const medAddl = gross > 250000 ? (gross - 250000) * 0.009 : 0;
  return Math.round(ss + medBase + medAddl);
}

/**
 * Returns annual State + Local income tax in USD (rounded to integer).
 */
export function calcStateLocalTax(grossAnnual, stateCode, localRatePct = 0) {
  const gross = Math.max(0, Number(grossAnnual) || 0);
  const code = String(stateCode || '').toUpperCase();
  const localRate = Math.max(0, Number(localRatePct) || 0) / 100;

  let stateTax = 0;
  let localTax = 0;

  switch (code) {
    case 'TX':
    case 'NH':
    case 'TN':
    case 'FL':
      stateTax = 0;
      localTax = 0;
      break;
    case 'PA':
      stateTax = gross * 0.0307;
      localTax = gross * localRate;
      break;
    case 'OH':
      // Ohio 2026 HB 96: 0% up to $26,050, flat 2.75% above + municipal income tax on full gross wages
      stateTax = Math.max(0, gross - 26050) * 0.0275;
      localTax = gross * localRate;
      break;
    case 'GA':
      // Georgia 2026: flat 4.99% with $30,000 MFJ standard deduction
      stateTax = Math.max(0, gross - 30000) * 0.0499;
      break;
    case 'IN':
      // Indiana 2026: flat 2.95% (2.90% starting Jan 1, 2027) + county LIT (Hamilton 1.10%)
      stateTax = Math.max(0, gross - 2000) * 0.0295;
      localTax = Math.max(0, gross - 2000) * localRate;
      break;
    case 'NC':
      // North Carolina 2026: flat 3.99% with $25,500 MFJ standard deduction, 0% local
      stateTax = Math.max(0, gross - 25500) * 0.0399;
      break;
    case 'MI':
      // Michigan 2026: flat 4.25% with 4 personal exemptions (~$5,600 x 4 = $22,400)
      stateTax = Math.max(0, gross - 22400) * 0.0425;
      break;
    case 'WI': {
      // Wisconsin 2026 MFJ graduated brackets after ~$24,000 estimated deduction/exemptions
      const taxable = Math.max(0, gross - 24000);
      stateTax = calcProgressiveTax(taxable, WI_2026_MFJ_BRACKETS);
      break;
    }
    case 'NJ': {
      // New Jersey progressive MFJ brackets after $2,000 MFJ + $3,000 (2 kids) exemptions
      const taxable = Math.max(0, gross - 5000);
      stateTax = calcProgressiveTax(taxable, NJ_MFJ_BRACKETS);
      break;
    }
    default:
      stateTax = gross * localRate;
      break;
  }

  return Math.round(stateTax + localTax);
}

export function estimateHouseholdMonthlyNet({
  primaryGross,
  spouseMonthlyNet = 0,
  stateCode,
  localRatePct = 0,
  children = 2,
}) {
  const gross = Math.max(0, Number(primaryGross) || 0);
  const federalTax = calcFederalIncomeTax2026(gross, children);
  const fica = calcFica2026(gross);
  const stateLocalTax = calcStateLocalTax(gross, stateCode, localRatePct);
  const totalTax = federalTax + fica + stateLocalTax;
  const effectiveRatePct = gross > 0 ? Math.round((totalTax / gross) * 1000) / 10 : 0;
  const netAnnual = Math.max(0, gross - totalTax);
  const netMonthly = Math.round(netAnnual / 12);
  const totalHouseholdMonthlyNet = netMonthly + Math.max(0, Number(spouseMonthlyNet) || 0);

  return {
    federalTax,
    fica,
    stateLocalTax,
    totalTax,
    effectiveRatePct,
    netAnnual,
    netMonthly,
    totalHouseholdMonthlyNet,
  };
}

/**
 * Transparent 7-Goal Weighted Relocation Fit Score (0–100)
 * Weights mirror the family's exact priorities:
 * - Safety / Low Crime: 18%
 * - Natural Hazard Safety & Power Grid Reliability: 18%
 * - T1D Hospital Quality & Proximity: 16%
 * - Public Schools & High Schools: 14%
 * - Taxes (State + Local Income Tax): 12%
 * - Housing Affordability (Rent & Buy Median): 12%
 * - High-Tech & Spouse Job Market Access: 10%
 */
export function calcRelocationFitScore(place) {
  // 1. Crime / Safety (18%)
  const crimeStr = String(place.niche_crime_grade || '');
  let crimePts = 75;
  if (crimeStr.startsWith('A+')) crimePts = 100;
  else if (crimeStr === 'A') crimePts = 96;
  else if (crimeStr.startsWith('A-')) crimePts = 90;
  else if (crimeStr.includes('Low') || crimeStr.startsWith('A*')) crimePts = 88;
  else if (crimeStr.startsWith('B+')) crimePts = 78;

  // 2. Natural Hazard Safety & Grid Reliability (18%)
  const sev = Number(place.fema_combined_severity) || 55;
  let weatherPts = Math.max(30, Math.min(100, 118 - sev * 0.85));
  if (String(place.power_grid_operator || '').includes('DTE')) weatherPts -= 8;
  if (String(place.power_grid_operator || '').includes('ERCOT')) weatherPts -= 25;
  weatherPts = Math.max(20, Math.min(100, weatherPts));

  // 3. T1D Hospital Quality & Proximity (16%)
  const drive = Number(place.t1d_hospital_drive_min) || 25;
  let t1dPts = Math.max(55, Math.min(100, 102 - drive * 1.1));
  const hosp = String(place.t1d_hospital_name || '');
  if (hosp.includes('Cincinnati Children') || hosp.includes('UPMC Children') || hosp.includes('Boston Children') || hosp.includes('Texas Children')) {
    t1dPts = Math.min(100, t1dPts + 10);
  } else if (hosp.includes('Duke Children') || hosp.includes('C.S. Mott') || hosp.includes('CHOP') || hosp.includes('Nationwide')) {
    t1dPts = Math.min(100, t1dPts + 6);
  }

  // 4. Public Schools & High Schools (14%)
  const schStr = String(place.niche_schools_grade || '');
  let schoolPts = 82;
  if (schStr.includes('A+')) schoolPts = 100;
  else if (schStr.includes('A/A-') || schStr.includes('A- / A')) schoolPts = 92;
  else if (schStr.includes('A-')) schoolPts = 88;
  else if (schStr.startsWith('A')) schoolPts = 95;

  // 5. Combined State + Local Income Tax (12%)
  const combTax = Number(place.combined_tax_pct ?? (Number(place.state_income_tax_pct || 0) + Number(place.local_income_tax_pct || 0)));
  let taxPts = Math.max(30, Math.min(100, 100 - combTax * 9));
  if (combTax === 0) taxPts = 100;

  // 6. Housing Affordability — Buy Median (60%) + Rent 3BR Mid (40%) (12%)
  const buy = Number(place.home_buy_median) || 450000;
  const rentMid = ((Number(place.rent_3br_min) || 2200) + (Number(place.rent_3br_max) || 2600)) / 2;
  const buyPts = Math.max(30, Math.min(100, 118 - (buy / 10000) * 1.15));
  const rentPts = Math.max(30, Math.min(100, 125 - (rentMid / 100) * 2.1));
  const housingPts = buyPts * 0.6 + rentPts * 0.4;

  // 7. High-Tech & Spouse Job Market Access (10%)
  const jobsPts = Number(place.tech_jobs_score) || 80;

  const total =
    crimePts * 0.18 +
    weatherPts * 0.18 +
    t1dPts * 0.16 +
    schoolPts * 0.14 +
    taxPts * 0.12 +
    housingPts * 0.12 +
    jobsPts * 0.10;

  return Math.round(Math.max(0, Math.min(100, total)));
}
