import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['How is the risk score worked out?', 'The score adds up the heater type, clearance to fabric and furniture, room size, smoke and carbon monoxide alarm state, children and pets, overnight use and ventilation. Fuel burning heaters in sealed rooms and missing carbon monoxide alarms add extra. Every factor is shown on the check screen. It is a transparent estimate, not an inspection.'],
  ['What do the bands mean?', 'Low means a calmer setup: keep the clearance and test alarms monthly. Guarded means usable with care and the checklist. High means fix the big items before the next cold night and never leave it unattended. Severe means do not run it as it stands.'],
  ['Why 3 feet?', 'Heater fires usually start when curtains, bedding, clothes or furniture sit too close and slowly heat until they ignite. Three feet of empty space in every direction is the widely taught clearance rule. Your manual may ask for more; follow the manual.'],
  ['What is carbon monoxide?', 'A colourless, odourless gas that fuel burning heaters, stoves and boilers can produce when they burn badly or fumes cannot escape. It can kill without warning, which is why a tested carbon monoxide alarm and ventilation matter so much with gas, kerosene and wood heaters.'],
  ['Can I leave a heater on overnight?', 'Portable heaters should be off before sleep. Warm the room first, switch off, and add blankets. If anyone is too cold at night, fix the home heating or bedding rather than running a portable heater beside a bed.'],
  ['Extension cords and power strips?', 'Plug electric heaters straight into a wall outlet. Extension cords and strips can overheat under a heater load even when they feel fine with a lamp. A hot plug or scorched cord means stop using that heater.'],
  ['An alarm is sounding. What now?', 'Leave the building at once with everyone, including pets if you can do it quickly, and call emergency services from outside. Do not stay to find the cause, open windows, or gather belongings. The same goes for headache, dizziness, nausea or confusion near a fuel burning heater.'],
];
export default function HelpScreen() {
  return (
    <Screen eyebrow="WARMCHECK · HELP" title="Help and safety" sub={DEMO_NOTE}>
      {FAQS.map(([q, a], i) => (
        <Rise key={q} index={i}>
          <GlassCard>
            <SectionTitle>{q}</SectionTitle>
            <Text style={styles.body}>{a}</Text>
          </GlassCard>
        </Rise>
      ))}
      <Rise index={FAQS.length}>
        <GlassCard>
          <SectionTitle>Important</SectionTitle>
          <Text style={styles.body}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
