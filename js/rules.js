/* ============================================================
   Ghar Poshan — health rules (fixed lists)
   ------------------------------------------------------------
   DRAFT VALUES. Taken from docs/Family nutrition app supplement rules.md
   (IOM/NIH upper limits, WHO anaemia and ferritin cut-offs, common lab
   reference ranges). A dietitian / physician must confirm them.
   Changing anything here is a release: bump VERSION and CACHE.
   ============================================================ */
(function () {
'use strict';

const thisYear = () => new Date().getFullYear();
const ageOf = m => (m && Number(m.birthYear)) ? thisYear() - Number(m.birthYear) : null;
const hasCond = (m, re) => re.test(String((m && m.conditions) || ''));
const isDiabetic = m => hasCond(m, /diab|sugar|dm\b/i);
const pregnant = m => m && m.pregnancy === 'Pregnant';

/* ---------------------------------------------------------- lab tests
   check(value, member) → { level: 'red'|'amber'|'ok', msg }
   red   = stop, show a doctor
   amber = low/borderline: food changes, maybe a maintenance dose, re-test in 3 months
*/
const R = (msg) => ({ level: 'red', msg });
const A = (msg) => ({ level: 'amber', msg });
const OK = (msg) => ({ level: 'ok', msg: msg || 'In range' });

const TESTS = [
  { key: 'hb', label: 'Haemoglobin', unit: 'g/dL', group: 'Blood',
    check(v, m) {
      const age = ageOf(m);
      let low = m && m.sex === 'M' ? 13 : 12, urgent = 8;
      if (age != null && age < 5) { low = 11; urgent = 7; }
      else if (age != null && age < 12) { low = 11.5; urgent = 7; }
      else if (age != null && age < 15) { low = 12; }
      if (pregnant(m)) { low = 11; urgent = 7; }
      if (v < urgent) return R('Severe anaemia range — see a doctor within a day or two');
      if (v < low) return R('Anaemia (below ' + low + ') — a doctor should find the cause before any iron');
      return OK();
    } },
  { key: 'ferritin', label: 'Ferritin', unit: 'ng/mL', group: 'Blood',
    check(v, m) {
      const age = ageOf(m);
      const high = m && m.sex === 'M' ? 300 : 200;
      if (v > high) return R('High iron stores — no iron supplements; show a doctor');
      if (v < (age != null && age < 5 ? 12 : 15)) return R('Iron deficiency — doctor to treat and check the cause');
      if (v < 30) return A('Low iron stores — iron-rich food; women/teen girls may need a low dose (dietitian)');
      return OK();
    } },
  { key: 'vitd', label: 'Vitamin D (25-OH)', unit: 'ng/mL', group: 'Vitamins',
    check(v) {
      if (v > 100) return R('Too high — stop all vitamin D and see a doctor');
      if (v < 12) return R('Very low — a doctor should prescribe a treatment course');
      if (v < 20) return A('Low — sunlight, food, maintenance dose; re-test in 3 months');
      if (v < 30) return A('Borderline — sunlight and food; maintenance optional');
      if (v > 50) return OK('Good — if taking vitamin D, a lower dose or stopping may be fine');
      return OK('Good');
    } },
  { key: 'b12', label: 'Vitamin B12', unit: 'pg/mL', group: 'Vitamins',
    check(v) {
      if (v < 150) return R('Very low — see a doctor (may need injections), especially with tingling or memory issues');
      if (v < 200) return A('Low — maintenance B12 + re-test in 3 months');
      if (v < 300) return A('Borderline — maintenance B12 reasonable for vegetarians / metformin users');
      return OK();
    } },
  { key: 'folate', label: 'Folate (serum)', unit: 'ng/mL', group: 'Vitamins',
    check(v) {
      if (v < 4) return A('Low — dals and leafy greens; check B12 before folic acid');
      return OK();
    } },
  { key: 'calcium', label: 'Calcium (serum)', unit: 'mg/dL', group: 'Minerals',
    check(v) {
      if (v > 10.5) return R('High — stop calcium and vitamin D supplements; see a doctor');
      if (v < 8.5) return R('Low — see a doctor');
      return OK();
    } },
  { key: 'hba1c', label: 'HbA1c', unit: '%', group: 'Sugar',
    check(v, m) {
      if (isDiabetic(m)) return v >= 8 ? R('Diabetes not well controlled — see the doctor') : v >= 7 ? A('Above the usual target of 7') : OK('At target');
      if (v >= 6.5) return R('Diabetes range — see a doctor');
      if (v >= 5.7) return A('Prediabetes — fewer refined carbs and sugar, more activity');
      return OK();
    } },
  { key: 'fbs', label: 'Fasting glucose', unit: 'mg/dL', group: 'Sugar',
    check(v, m) {
      if (isDiabetic(m)) return v >= 180 ? R('High — see the doctor') : v > 130 ? A('Above the usual target') : OK();
      if (v >= 126) return R('Diabetes range — see a doctor');
      if (v >= 100) return A('Prediabetes range');
      if (v < 70) return A('Low');
      return OK();
    } },
  { key: 'ldl', label: 'LDL cholesterol', unit: 'mg/dL', group: 'Heart',
    check(v) { return v >= 190 ? R('Very high — see a doctor') : v >= 130 ? A('High — less fried food, more fibre') : OK(); } },
  { key: 'tg', label: 'Triglycerides', unit: 'mg/dL', group: 'Heart',
    check(v) { return v >= 500 ? R('Very high — see a doctor') : v >= 150 ? A('High — less sugar, refined carbs and alcohol') : OK(); } },
  { key: 'tsh', label: 'TSH (thyroid)', unit: 'mIU/L', group: 'Other',
    check(v) { return (v < 0.4 || v > 4.5) ? R('Outside the usual range — see a doctor (use the lab\'s own range if different)') : OK(); } },
  { key: 'egfr', label: 'eGFR (kidney)', unit: 'mL/min', group: 'Other',
    check(v) { return v < 60 ? R('Reduced kidney function — no supplements without a doctor') : OK(); } },
  { key: 'alt', label: 'ALT / SGPT (liver)', unit: 'U/L', group: 'Other',
    check(v) { return v > 80 ? R('High — see a doctor') : v > 40 ? A('Mildly high — often fatty liver; food and activity') : OK(); } },
  { key: 'albumin', label: 'Albumin', unit: 'g/dL', group: 'Other',
    check(v) { return v < 3.5 ? A('Low — protein intake may be too little (check with doctor)') : OK(); } },
  { key: 'sodium', label: 'Sodium', unit: 'mmol/L', group: 'Other',
    check(v) { return (v < 130 || v > 150) ? R('Outside a safe range — see a doctor') : v < 135 ? A('Mildly low — check with doctor before cutting salt') : OK(); } }
];
const TEST_BY_KEY = Object.fromEntries(TESTS.map(t => [t.key, t]));

// Months until the next test of the same kind, by result level
const RETEST_MONTHS = { red: 1, amber: 3, ok: 12 };

/* ---------------------------------------------------------- nutrients
   ul: [[ageFrom, ageTo, limit per day], ...] in the nutrient's unit. null = no limit set.
*/
const NUTRIENTS = [
  { key: 'Vitamin D', unit: 'IU', ul: [[0, 0, 1000], [1, 3, 2500], [4, 8, 3000], [9, 200, 4000]],
    note: 'D3 preferred. 60,000 IU sachets/injections only on a doctor\'s prescription with an end date.' },
  { key: 'Vitamin B12', unit: 'mcg', ul: null, note: 'No upper limit; 500–1000 mcg/day is the usual maintenance range.' },
  { key: 'Iron', unit: 'mg', ul: [[0, 13, 40], [14, 200, 45]],
    note: 'Elemental iron. Keep away from children. Not for men or post-menopausal women without a doctor.' },
  { key: 'Calcium', unit: 'mg', ul: [[1, 8, 2500], [9, 18, 3000], [19, 50, 2500], [51, 200, 2000]],
    note: 'Limit includes food — leave room for milk, curd, paneer, ragi. Max 500 mg per dose.' },
  { key: 'Folic acid', unit: 'mcg', ul: [[1, 3, 300], [4, 8, 400], [9, 13, 600], [14, 18, 800], [19, 200, 1000]],
    note: 'Check B12 first. 400 mcg/day when planning a pregnancy.' },
  { key: 'Zinc', unit: 'mg', ul: [[1, 3, 7], [4, 8, 12], [9, 13, 23], [14, 18, 34], [19, 200, 40]],
    note: 'Watch "immunity" combos — long-term high zinc causes copper deficiency.' },
  { key: 'Omega-3', unit: 'mg', ul: [[0, 200, 1000]],
    note: 'EPA+DHA. Pilot cap without a doctor (not a formal limit). Doctor first if on blood thinners.' },
  { key: 'Vitamin A', unit: 'mcg', ul: [[1, 3, 600], [4, 8, 900], [9, 13, 1700], [14, 18, 2800], [19, 200, 3000]],
    note: 'Preformed retinol. Risky in pregnancy. Never start without a doctor.' },
  { key: 'Magnesium', unit: 'mg', ul: [[1, 3, 65], [4, 8, 110], [9, 200, 350]],
    note: 'From supplements only. Avoid with kidney disease.' },
  { key: 'Protein', unit: 'g', ul: null, note: 'Food first — national guidelines advise against protein powders.' },
  { key: 'Other', unit: '', ul: null, note: 'Herbal / Ayurvedic and others: recorded for the doctor, not checked here.' }
];
const NUT_BY_KEY = Object.fromEntries(NUTRIENTS.map(n => [n.key, n]));

function upperLimit(nutrient, member) {
  const n = NUT_BY_KEY[nutrient];
  const age = ageOf(member);
  if (!n || !n.ul || age == null) return null;
  const band = n.ul.find(b => age >= b[0] && age <= b[1]);
  return band ? band[2] : null;
}

const FREQ_DIV = { Daily: 1, Weekly: 7, Monthly: 30 };
function dailyAmount(s) {
  const dose = Number(s.dose), servings = s.servings === '' || s.servings == null ? 1 : Number(s.servings);
  if (!dose || isNaN(dose)) return 0;
  return dose * (isNaN(servings) ? 1 : servings) / (FREQ_DIV[s.frequency] || 1);
}

/* Supplement-level warnings that don't depend on totals */
function supplementWarnings(s, member) {
  const out = [];
  const age = ageOf(member);
  if (s.nutrient === 'Vitamin D' && Number(s.dose) >= 50000)
    out.push({ level: 'red', msg: 'Treatment-size dose — only with a doctor\'s prescription and an end date' });
  if (s.nutrient === 'Iron' && member && (member.sex === 'M' || (member.sex === 'F' && age != null && age >= 50)))
    out.push({ level: 'red', msg: 'Iron for men / women over 50 — only on a doctor\'s advice (low iron can signal blood loss)' });
  if (s.nutrient === 'Vitamin A' && pregnant(member))
    out.push({ level: 'red', msg: 'Vitamin A in pregnancy — doctor only' });
  if (s.nutrient === 'Omega-3' && hasCond(member, /warfarin|blood thinner|apixaban|clopidogrel|ecosprin|aspirin/i) ||
      s.nutrient === 'Omega-3' && /warfarin|apixaban|clopidogrel|ecosprin|aspirin|acitrom/i.test(String(member && member.medicines || '')))
    out.push({ level: 'red', msg: 'On a blood thinner — check with the doctor first' });
  if (age != null && age < 12 && s.nutrient !== 'Other')
    out.push({ level: 'amber', msg: 'Child — confirm dose with the paediatrician' });
  return out;
}

/* Medicine-related reminders shown on a member's page */
function medicineNotes(member) {
  const med = String((member && member.medicines) || '').toLowerCase();
  const out = [];
  if (/metformin/.test(med)) out.push('Metformin lowers B12 — test B12 every year.');
  if (/thyrox|levothyrox|eltroxin|thyronorm/.test(med)) out.push('Thyroid tablet: take calcium / iron at least 4 hours apart.');
  if (/pantoprazole|omeprazole|rabeprazole|esomeprazole|pan[\s-]?d|pan 40|razo/.test(med)) out.push('Acid-reducing medicine lowers B12, iron and calcium absorption — test B12 yearly.');
  if (/warfarin|acitrom|apixaban|clopidogrel|ecosprin|aspirin/.test(med)) out.push('Blood thinner: no omega-3, vitamin E, vitamin K or herbal products without the doctor.');
  if (/hydrochlorothiazide|chlorthalidone|thiazide/.test(med)) out.push('Thiazide diuretic + calcium/vitamin D can raise calcium — check serum calcium.');
  return out;
}

window.RULES = { TESTS, TEST_BY_KEY, RETEST_MONTHS, NUTRIENTS, NUT_BY_KEY, upperLimit, dailyAmount, supplementWarnings, medicineNotes, ageOf };
})();
