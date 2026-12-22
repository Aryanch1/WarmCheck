import { assessHeat, setupTitle } from './warm';
import { BAND_LABEL, HEATER_LABEL, type CoachKind, type CoachResult, type HeatInput } from './types';

/**
 * Labelled DEMO coach: plain-words templates over the on-device
 * assessment, used until the Python backend answers with a live key.
 * General guidance only, never a substitute for the manual.
 */
export function demoCoach(kind: CoachKind, input: HeatInput, note: string): CoachResult {
  const report = assessHeat(input);
  const room = setupTitle(input);
  let message: string;
  if (kind === 'message') {
    message = 'Hi everyone, I checked our heating setup (' + room + ') with WarmCheck. Heater: '
      + HEATER_LABEL[input.heaterType].toLowerCase() + ', nearest fabric or furniture '
      + input.distanceFeet + ' feet away. Risk came out ' + report.score + ' of 100 ('
      + BAND_LABEL[report.band].toLowerCase() + '). ' + report.headline + ' ' + report.saferSetup
      + ' Please keep the 3 foot zone empty and switch it off before sleep.'
      + (note.trim() ? ' Note: ' + note.trim() : '');
  } else if (kind === 'checklist') {
    message = 'Heating checklist for ' + room + ' (' + report.score + ' of 100, '
      + BAND_LABEL[report.band].toLowerCase() + ' risk). Before: ' + report.before.join(' ')
      + ' While it runs: ' + report.during.join(' ') + ' At night: ' + report.night.join(' ')
      + ' Fix first: ' + report.fixFirst.join(', ') + '.';
  } else {
    message = 'For ' + room + ', heating risk is ' + report.score + ' of 100 ('
      + BAND_LABEL[report.band].toLowerCase() + '). ' + report.headline + ' ' + report.saferSetup
      + ' Biggest factors: ' + report.factors.slice().sort((a, b) => b.points - a.points).slice(0, 3)
        .map((f) => f.label.toLowerCase()).join('; ') + '.'
      + (note.trim() ? ' You added: ' + note.trim() : '');
  }
  return {
    message,
    tips: [
      'Three feet clear in every direction, on a flat hard floor, plugged straight into the wall.',
      'Test smoke and carbon monoxide alarms monthly. An alarm sounding means leave and call emergency services.',
      'General guidance only. Follow your heater manual and local fire guidance.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, input: HeatInput): string {
  const q = question.toLowerCase();
  const report = assessHeat(input);
  if (q.includes('carbon') || q.includes('co alarm') || q.includes('monoxide')) {
    return 'Carbon monoxide is colourless and odourless, and fuel burning heaters can produce it. '
      + 'Fit a carbon monoxide alarm where the manual and local fire guidance say, test it monthly, and ventilate while the heater burns. '
      + 'Headache, dizziness, nausea or confusion means leave at once and call emergency services from outside.';
  }
  if (q.includes('overnight') || q.includes('sleep') || q.includes('night')) {
    return 'Portable heaters should be off before sleep. Warm the room first, then switch off and add blankets. '
      + 'Your current check scores ' + report.score + ' of 100. ' + report.saferSetup;
  }
  if (q.includes('distance') || q.includes('feet') || q.includes('curtain') || q.includes('sofa') || q.includes('furniture')) {
    return 'Keep everything that can burn at least 3 feet from the heater in every direction: curtains, bedding, '
      + 'clothes, paper and furniture. Your setup has ' + input.distanceFeet + ' feet, scoring ' + report.score + ' of 100.';
  }
  if (q.includes('extension') || q.includes('plug') || q.includes('cord')) {
    return 'Plug electric heaters straight into a wall outlet. Extension cords and power strips can overheat under a heater load. '
      + 'If the plug or cord feels hot or looks scorched, stop using the heater.';
  }
  if (q.includes('alarm') || q.includes('smoke')) {
    return 'Test smoke and carbon monoxide alarms monthly with the test button, and replace units past their printed expiry date. '
      + 'If an alarm sounds, leave the building and call emergency services from outside. Do not hunt for the cause first.';
  }
  if (q.includes('child') || q.includes('pet') || q.includes('dog') || q.includes('cat')) {
    return 'Children and pets need a guard or barrier and a clear no touch zone, because they can knock a heater over or drape fabric on it. '
      + 'Never leave them alone in the room with it running.';
  }
  return 'Your current check scores ' + report.score + ' of 100 (' + BAND_LABEL[report.band].toLowerCase()
    + ' risk). ' + report.headline + ' Ask me about carbon monoxide, overnight use, clearance distance, extension cords, alarms, or children and pets.';
}
