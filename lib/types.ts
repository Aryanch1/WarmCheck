import Constants from 'expo-constants';

export type HeaterType = 'electric' | 'oil' | 'ceramic' | 'gas' | 'kerosene' | 'wood';
export const HEATERS: { id: HeaterType; label: string; icon: string }[] = [
  { id: 'electric', label: 'Electric space heater', icon: 'flash' },
  { id: 'oil', label: 'Oil filled radiator', icon: 'thermometer' },
  { id: 'ceramic', label: 'Ceramic fan heater', icon: 'sunny' },
  { id: 'gas', label: 'Gas heater (unvented)', icon: 'flame' },
  { id: 'kerosene', label: 'Kerosene heater', icon: 'flame-outline' },
  { id: 'wood', label: 'Wood stove', icon: 'bonfire' },
];
export const HEATER_LABEL: Record<HeaterType, string> = {
  electric: 'Electric space heater', oil: 'Oil filled radiator', ceramic: 'Ceramic fan heater',
  gas: 'Gas heater (unvented)', kerosene: 'Kerosene heater', wood: 'Wood stove',
};
export const COMBUSTION: HeaterType[] = ['gas', 'kerosene', 'wood'];

export type AlarmState = 'working' | 'untested' | 'none';
export const ALARMS: { id: AlarmState; label: string; icon: string }[] = [
  { id: 'working', label: 'Working, tested recently', icon: 'checkmark-circle' },
  { id: 'untested', label: 'Fitted, not tested lately', icon: 'help-circle' },
  { id: 'none', label: 'No alarm in this area', icon: 'alert-circle' },
];
export const ALARM_LABEL: Record<AlarmState, string> = {
  working: 'Working, tested recently', untested: 'Fitted, not tested lately', none: 'No alarm in this area',
};

export type Occupants = 'adults' | 'children' | 'pets' | 'both';
export const OCCUPANTS: { id: Occupants; label: string; icon: string }[] = [
  { id: 'adults', label: 'Adults only', icon: 'person' },
  { id: 'children', label: 'Children in the home', icon: 'people' },
  { id: 'pets', label: 'Pets roam the room', icon: 'paw' },
  { id: 'both', label: 'Children and pets', icon: 'home' },
];
export const OCCUPANT_LABEL: Record<Occupants, string> = {
  adults: 'Adults only', children: 'Children in the home', pets: 'Pets roam the room', both: 'Children and pets',
};

export type OvernightUse = 'never' | 'sometimes' | 'nightly';
export const OVERNIGHTS: { id: OvernightUse; label: string; icon: string }[] = [
  { id: 'never', label: 'Off before sleep', icon: 'moon' },
  { id: 'sometimes', label: 'Sometimes left on', icon: 'moon-outline' },
  { id: 'nightly', label: 'Runs all night', icon: 'bed' },
];
export const OVERNIGHT_LABEL: Record<OvernightUse, string> = {
  never: 'Off before sleep', sometimes: 'Sometimes left on', nightly: 'Runs all night',
};

export type Ventilation = 'good' | 'some' | 'sealed';
export const VENTILATIONS: { id: Ventilation; label: string; icon: string }[] = [
  { id: 'good', label: 'Window cracked or vent open', icon: 'leaf' },
  { id: 'some', label: 'Door open to hallway', icon: 'enter-outline' },
  { id: 'sealed', label: 'Room sealed shut', icon: 'lock-closed-outline' },
];
export const VENTILATION_LABEL: Record<Ventilation, string> = {
  good: 'Window cracked or vent open', some: 'Door open to hallway', sealed: 'Room sealed shut',
};

export interface HeatInput {
  roomName: string;
  heaterType: HeaterType;
  roomSqFt: number;
  distanceFeet: number;
  smokeAlarm: AlarmState;
  coAlarm: AlarmState;
  occupants: Occupants;
  overnight: OvernightUse;
  ventilation: Ventilation;
}
export interface SavedSetup extends HeatInput { id: string; savedAt: number; }
export type RiskBand = 'low' | 'guarded' | 'high' | 'severe';
export const BAND_LABEL: Record<RiskBand, string> = {
  low: 'Low', guarded: 'Guarded', high: 'High', severe: 'Severe',
};
export type HistoryKind = 'check' | 'setup' | 'coach';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'plan' | 'message' | 'checklist';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'plan', label: 'Plain words plan' },
  { id: 'message', label: 'Note for the household' },
  { id: 'checklist', label: 'Heating checklist' },
];
export const DISCLAIMER = 'WarmCheck gives general guidance only. It is not a substitute for the manufacturer instructions for your heater or for local fire guidance, and its risk score is an estimate from what you enter, not an inspection of your home. Follow the manual for your exact heater and your local fire service advice. If an alarm is sounding, or anyone has headache, dizziness, nausea or confusion, leave the building at once and call emergency services from outside.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the Python backend is connected with its server side key. The risk score, safer setup advice, checklists and saved setups work fully on device either way.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
