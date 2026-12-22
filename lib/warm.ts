import type { HeatInput, RiskBand } from './types';

/**
 * WarmCheck home heating safety engine (on device, transparent).
 * The score adds up what makes a heater setup dangerous: fuel-burning
 * heaters that can produce carbon monoxide, fabric or furniture inside
 * the three foot clearance zone, a small room that heats and fills with
 * fumes faster, missing or untested smoke and carbon monoxide alarms,
 * children and pets who can knock or touch the heater, running it
 * overnight while everyone sleeps, and a sealed room with no fresh air.
 * Every factor is returned so the app can show its working. This is
 * general guidance, not an inspection and not a substitute for the
 * manufacturer instructions or local fire guidance.
 */
export interface Factor { label: string; points: number; }
export interface Assessment {
  score: number;
  band: RiskBand;
  headline: string;
  saferSetup: string;
  factors: Factor[];
  before: string[];
  during: string[];
  night: string[];
  fixFirst: string[];
}
const HEATER_POINTS = { electric: 8, oil: 5, ceramic: 8, gas: 24, kerosene: 30, wood: 20 } as const;
const ALARM_POINTS = { working: -6, untested: 6, none: 16 } as const;
const OCCUPANT_POINTS = { adults: 0, children: 10, pets: 8, both: 16 } as const;
const OVERNIGHT_POINTS = { never: 0, sometimes: 10, nightly: 20 } as const;
const VENT_POINTS = { good: -4, some: 2, sealed: 12 } as const;

export function bandFor(score: number): RiskBand {
  if (score >= 75) return 'severe';
  if (score >= 50) return 'high';
  if (score >= 25) return 'guarded';
  return 'low';
}
function distancePoints(feet: number): { points: number; label: string } {
  if (feet < 1) return { points: 34, label: 'Fabric or furniture under 1 foot away: inside the ignition zone' };
  if (feet < 3) return { points: 24, label: 'Fabric or furniture ' + feet + ' feet away: inside the 3 foot clearance zone' };
  if (feet < 5) return { points: 6, label: 'Clearance ' + feet + ' feet: past 3 feet, more is calmer' };
  return { points: -4, label: 'Clearance ' + feet + ' feet: a generous empty zone around the heater' };
}
function roomPoints(sqFt: number): { points: number; label: string } {
  if (sqFt < 100) return { points: 12, label: 'Small room (' + sqFt + ' sq ft): heat and fumes build up fast' };
  if (sqFt < 180) return { points: 6, label: 'Modest room (' + sqFt + ' sq ft)' };
  if (sqFt > 350) return { points: -2, label: 'Large room (' + sqFt + ' sq ft): heat disperses' };
  return { points: 0, label: 'Room size ' + sqFt + ' sq ft' };
}
export function assessHeat(input: HeatInput): Assessment {
  const combustion = input.heaterType === 'gas' || input.heaterType === 'kerosene' || input.heaterType === 'wood';
  const factors: Factor[] = [];
  const add = (label: string, points: number) => { if (points !== 0) factors.push({ label, points }); };
  add(combustion ? 'Fuel burning heater: carbon monoxide is the hidden risk' : 'Heater type', HEATER_POINTS[input.heaterType]);
  const d = distancePoints(input.distanceFeet); add(d.label, d.points);
  const r = roomPoints(input.roomSqFt); add(r.label, r.points);
  add('Smoke alarm', ALARM_POINTS[input.smokeAlarm]);
  add(combustion ? 'Carbon monoxide alarm (essential with this heater)' : 'Carbon monoxide alarm', ALARM_POINTS[input.coAlarm] + (combustion && input.coAlarm === 'none' ? 8 : 0));
  add('Children and pets near the heater', OCCUPANT_POINTS[input.occupants]);
  add('Overnight use while people sleep', OVERNIGHT_POINTS[input.overnight]);
  add(combustion && input.ventilation === 'sealed' ? 'Sealed room with a fuel burning heater: fumes have nowhere to go' : 'Ventilation', VENT_POINTS[input.ventilation] + (combustion && input.ventilation === 'sealed' ? 8 : 0));
  const raw = factors.reduce((sum, f) => sum + f.points, 0);
  const score = Math.max(0, Math.min(100, raw));
  const band = bandFor(score);
  const headline = band === 'severe'
    ? 'Do not run this setup as it stands. Move the heater, fix the alarms, or switch it off until the big items below are done.'
    : band === 'high'
      ? 'High risk setup. Work through the fix first list before the next cold night, and do not leave it running unattended.'
      : band === 'guarded'
        ? 'Usable with care. Keep the clearance zone empty, test the alarms, and use the checklist every time.'
        : 'A calmer setup. Keep the clearance, keep alarms tested, and recheck whenever furniture moves.';
  const saferSetup = input.distanceFeet < 3
    ? 'Safer setup: move the heater or the furniture so nothing that can burn sits within 3 feet in any direction, on a flat hard floor, away from doorways and walkways.'
    : combustion && input.coAlarm !== 'working'
      ? 'Safer setup: fit and test a carbon monoxide alarm where the manual and local fire guidance say, keep a window cracked while this heater runs, and never run it overnight.'
      : input.overnight !== 'never'
        ? 'Safer setup: warm the room before bed, then switch portable heaters off for sleep and add blankets instead. If heat must run, use the home heating system, not a portable heater beside the bed.'
        : input.smokeAlarm !== 'working'
          ? 'Safer setup: fit or test the smoke alarm today, keep the 3 foot zone empty, and plug electric heaters straight into the wall, never an extension cord.'
          : 'Safer setup: keep this arrangement, photograph it so the room resets the same way, and retest both alarms monthly.';
  const before: string[] = [
    input.distanceFeet < 3
      ? 'Clear everything that can burn to at least 3 feet from the heater: curtains, bedding, clothes, paper, furniture.'
      : 'Walk the 3 foot zone and confirm it is still empty in every direction.',
    'Set the heater on a flat, hard, level floor. Never on a bed, chair, rug pile or wobbly table.',
    input.smokeAlarm === 'working' ? 'Press the smoke alarm test button and hear it sound.' : 'Fit or test the smoke alarm before the heater goes on.',
    combustion
      ? (input.coAlarm === 'working' ? 'Press the carbon monoxide alarm test button and hear it sound.' : 'Fit and test a carbon monoxide alarm before this fuel burning heater runs again.')
      : 'Check the cord and plug for damage or heat marks. Plug straight into the wall, never an extension cord or power strip.',
  ];
  if (input.occupants !== 'adults') before.push('Put a guard or barrier between the heater and children or pets, and agree the no touch zone out loud.');
  if (combustion) before.push('Crack a window or open the vent the manual asks for, and check the flame looks as the manual describes.');
  const during: string[] = [
    'Stay in the room while it runs. Portable heaters are never leave alone appliances.',
    'Keep drying clothes, towels and blankets off and away from the heater, however tempting.',
    input.occupants !== 'adults' ? 'Watch for small hands, tails and knocked toys drifting into the clearance zone.' : 'Keep walkways past the heater clear so nobody brushes it carrying laundry or bedding.',
    'If the plug, cord or casing smells hot, buzzes, or looks scorched, switch off, unplug when cool, and stop using it.',
  ];
  if (combustion) during.push('Headache, dizziness, nausea or confusion can mean carbon monoxide: leave at once and call emergency services from outside.');
  const night: string[] = [
    input.overnight === 'never' ? 'Switch the heater off before sleep, as planned, and let blankets do the night shift.' : 'Change the plan: switch portable heaters off before sleep and add blankets or warmer bedding.',
    'Do a last walk: heater off or safely set, clearance zone empty, alarms showing their ready light.',
    'Keep bedroom doors and escape routes as your local fire guidance advises, and know two ways out.',
    'Never bring an outdoor grill, generator or camping stove inside for heat, however cold the night.',
  ];
  const fixFirst: string[] = [];
  if (input.distanceFeet < 3) fixFirst.push('3 foot clearance zone');
  if (input.smokeAlarm !== 'working') fixFirst.push('Working smoke alarm, tested');
  if (input.coAlarm !== 'working') fixFirst.push('Working carbon monoxide alarm, tested');
  if (input.overnight !== 'never') fixFirst.push('Off before sleep rule');
  if (combustion && input.ventilation === 'sealed') fixFirst.push('Ventilation while it burns');
  if (input.occupants !== 'adults') fixFirst.push('Guard or barrier for children and pets');
  if (fixFirst.length === 0) fixFirst.push('Monthly alarm tests', 'Keep the clearance zone empty');
  return { score, band, headline, saferSetup, factors, before, during, night, fixFirst };
}
export function setupTitle(input: HeatInput): string {
  return input.roomName.trim() || 'Heating setup';
}
