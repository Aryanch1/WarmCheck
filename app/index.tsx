import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, EmberTrail, Field, GhostButton, GlassCard, HearthHero, PrimaryButton, Rise, Screen, SectionTitle, SheetCard, Stepper } from '@/components/ui';
import { assessHeat, setupTitle } from '@/lib/warm';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { ALARMS, DISCLAIMER, HEATERS, OCCUPANTS, OVERNIGHTS, VENTILATIONS } from '@/lib/types';

export default function CheckScreen() {
  const router = useRouter();
  const { input, setInput, demoActive, clearDemo, loadDemo, saveSetup, recordHistory, reuseNote, reuseTick } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const report = useMemo(() => assessHeat(input), [input]);
  const room = setupTitle(input);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const chips = <T extends string>(items: { id: T; label: string; icon: string }[], value: T, set: (v: T) => void) => (
    <View style={styles.chipRow}>
      {items.map((item) => (
        <Chip key={item.id} label={item.label} icon={item.icon} selected={value === item.id} onPress={() => set(item.id)} />
      ))}
    </View>
  );
  const heroCard = (
    <GlassCard>
      <HearthHero score={report.score} band={report.band} distanceFeet={input.distanceFeet} />
      <EmberTrail steps={7} danger={report.score / 100} />
      <Text style={styles.headline}>{report.headline}</Text>
      <Text style={styles.body}>{report.saferSetup}</Text>
      <PrimaryButton label="See my heating plan" onPress={() => {
        recordHistory('Checked ' + room + ': ' + report.score + ' of 100', 'check', input);
        router.replace('/plan' as never);
      }} />
      <GhostButton label="Save this setup" onPress={() => {
        const saved = saveSetup();
        recordHistory('Saved setup ' + saved.roomName, 'setup', input);
        setSavedNote('Saved: ' + saved.roomName + '. Find it under History, in your saved setups.');
      }} />
      {savedNote ? <Text style={styles.savedNote}>{savedNote}</Text> : null}
    </GlassCard>
  );
  const inputsCard = (
    <SheetCard>
      <SectionTitle>Your room and heater</SectionTitle>
      <Field label="Room name (optional)" placeholder="Bedroom, living room, nursery" value={input.roomName}
        onChangeText={(v) => setInput({ roomName: v })} />
      <View style={styles.stepRow}>
        <Stepper label="Room size" value={input.roomSqFt} unit="sq ft" step={10} min={40} max={800}
          onChange={(v) => setInput({ roomSqFt: v })} />
        <Stepper label="Distance to fabric or furniture" value={input.distanceFeet} unit="feet" step={0.5} min={0} max={12}
          onChange={(v) => setInput({ distanceFeet: v })} />
      </View>
      <Text style={styles.groupLabel}>HEATER TYPE</Text>
      {chips(HEATERS, input.heaterType, (v) => setInput({ heaterType: v }))}
      <Text style={styles.groupLabel}>SMOKE ALARM</Text>
      {chips(ALARMS, input.smokeAlarm, (v) => setInput({ smokeAlarm: v }))}
      <Text style={styles.groupLabel}>CARBON MONOXIDE ALARM</Text>
      {chips(ALARMS, input.coAlarm, (v) => setInput({ coAlarm: v }))}
      <Text style={styles.groupLabel}>CHILDREN AND PETS</Text>
      {chips(OCCUPANTS, input.occupants, (v) => setInput({ occupants: v }))}
      <Text style={styles.groupLabel}>OVERNIGHT USE</Text>
      {chips(OVERNIGHTS, input.overnight, (v) => setInput({ overnight: v }))}
      <Text style={styles.groupLabel}>VENTILATION</Text>
      {chips(VENTILATIONS, input.ventilation, (v) => setInput({ ventilation: v }))}
    </SheetCard>
  );
  return (
    <Screen eyebrow="WARMCHECK · HEATING CHECK" title="Is this heater setup safe?"
      sub="Enter the heater, room size, clearance, alarms, who shares the room, overnight use and ventilation. The hearth scores the risk and builds your plan."
      refreshing={refreshing} onRefresh={refresh}>
      {demoActive ? (
        <Rise index={0}>
          <GlassCard>
            <Badge label="DEMO SCENARIO" />
            <Text style={styles.body}>This is a seeded demo setup so you can see WarmCheck work: a kerosene heater by bedroom curtains, no carbon monoxide alarm, children and pets, running all night in a sealed room. Change anything, or clear it and start with your own room.</Text>
            <GhostButton label="Clear demo, start my check" onPress={clearDemo} />
          </GlassCard>
        </Rise>
      ) : (
        <Rise index={0}>
          <GhostButton label="Load the demo scenario" onPress={loadDemo} />
        </Rise>
      )}
      {reuseNote ? <Text key={reuseTick} style={styles.savedNote}>Loaded: {reuseNote}. The hearth below shows it.</Text> : null}
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.pane}>{heroCard}</View>
          <View style={styles.pane}>{inputsCard}</View>
        </View>
      ) : (<><Rise index={1}>{heroCard}</Rise><Rise index={2}>{inputsCard}</Rise></>)}
      <Rise index={3}>
        <GlassCard>
          <SectionTitle>Why this score</SectionTitle>
          {report.factors.map((f) => (
            <View key={f.label} style={styles.factorRow}>
              <Text style={[styles.body, { flex: 1 }]}>{f.label}</Text>
              <Text style={[styles.factorPoints, { color: f.points > 0 ? palette.emberDeep : palette.ok }]}>
                {f.points > 0 ? '+' : ''}{f.points}
              </Text>
            </View>
          ))}
          <Text style={styles.caption}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  headline: { ...type.subtitle, color: palette.ink, textAlign: 'center' },
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
  savedNote: { ...type.bodyStrong, color: palette.emberDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupLabel: { ...type.label, color: palette.emberDeep, marginTop: 8 },
  stepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  twoPane: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  pane: { flex: 1 },
  factorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  factorPoints: { fontFamily: 'Fraunces_800ExtraBold', fontSize: 16 },
});
