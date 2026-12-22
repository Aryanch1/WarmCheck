// WarmCheck heating-risk engine tests. Run: npm run test:warm
// Node strips the types from lib/warm.ts; the engine has no runtime imports.
import assert from 'node:assert/strict';
import { assessHeat, bandFor } from '../lib/warm.ts';

const base = {
  roomName: '', heaterType: 'electric', roomSqFt: 180, distanceFeet: 4,
  smokeAlarm: 'working', coAlarm: 'working', occupants: 'adults',
  overnight: 'never', ventilation: 'some',
};

// Demo scenario: kerosene by curtains, no CO alarm, kids+pets, all night, sealed = severe.
const severe = assessHeat({
  ...base, heaterType: 'kerosene', roomSqFt: 110, distanceFeet: 1.5,
  smokeAlarm: 'untested', coAlarm: 'none', occupants: 'both',
  overnight: 'nightly', ventilation: 'sealed',
});
assert.ok(severe.score >= 75, 'severe score, got ' + severe.score);
assert.equal(severe.band, 'severe');
assert.ok(severe.headline.includes('Do not run'), 'severe headline');
assert.ok(severe.saferSetup.includes('3 feet'), 'clearance advice present');
assert.ok(severe.fixFirst.includes('Working carbon monoxide alarm, tested'), 'fix first CO alarm');
assert.ok(severe.night.some((s) => s.includes('off before sleep')), 'night rule present');

// Oil radiator, generous clearance, tested alarms, adults, off at night = low.
const calm = assessHeat({
  ...base, heaterType: 'oil', roomSqFt: 300, distanceFeet: 6, ventilation: 'good',
});
assert.ok(calm.score < 25, 'calm score, got ' + calm.score);
assert.equal(calm.band, 'low');

// Clearance ordering: closer is always worse.
assert.ok(assessHeat({ ...base, distanceFeet: 0.5 }).score > assessHeat({ ...base, distanceFeet: 2 }).score);
assert.ok(assessHeat({ ...base, distanceFeet: 2 }).score > assessHeat({ ...base, distanceFeet: 4 }).score);
assert.ok(assessHeat({ ...base, distanceFeet: 4 }).score > assessHeat({ ...base, distanceFeet: 7 }).score);

// Fuel burning + sealed + no CO alarm compounds.
const exposed = assessHeat({ ...base, heaterType: 'gas', ventilation: 'sealed', coAlarm: 'none' });
const defended = assessHeat({ ...base, heaterType: 'gas', ventilation: 'good', coAlarm: 'working' });
assert.ok(exposed.score - defended.score >= 30, 'combustion protection gap, got ' + (exposed.score - defended.score));

// Overnight, children/pets, missing alarms, small room all add risk.
assert.ok(assessHeat({ ...base, overnight: 'nightly' }).score > assessHeat(base).score);
assert.ok(assessHeat({ ...base, occupants: 'both' }).score > assessHeat(base).score);
assert.ok(assessHeat({ ...base, smokeAlarm: 'none' }).score > assessHeat(base).score);
assert.ok(assessHeat({ ...base, roomSqFt: 80 }).score > assessHeat({ ...base, roomSqFt: 400 }).score);

// Every report carries ordered checklists, fix list, factors, safer setup.
for (const r of [severe, calm, exposed, defended]) {
  assert.ok(r.before.length >= 4);
  assert.ok(r.during.length >= 4);
  assert.ok(r.night.length >= 4);
  assert.ok(r.fixFirst.length >= 1);
  assert.ok(r.factors.length >= 3);
  assert.ok(r.saferSetup.includes('Safer setup'));
  assert.ok(r.score >= 0 && r.score <= 100);
}
assert.equal(bandFor(85), 'severe');
assert.equal(bandFor(50), 'high');
assert.equal(bandFor(30), 'guarded');
assert.equal(bandFor(5), 'low');

console.log('warm engine tests passed: severe=' + severe.score + ' (' + severe.band + '), calm=' + calm.score + ' (' + calm.band + '), exposed/defended=' + exposed.score + '/' + defended.score);
