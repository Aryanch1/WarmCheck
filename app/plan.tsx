import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, EmberTrail, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, SheetCard } from '@/components/ui';
import { assessHeat, setupTitle } from '@/lib/warm';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function PlanScreen() {
  const router = useRouter();
  const { input, checked, toggleChecked } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const report = useMemo(() => assessHeat(input), [input]);
  const allItems = [...report.before, ...report.during, ...report.night];
  const done = allItems.filter((i) => checked.includes(i)).length;
  const section = (title: string, items: string[], index: number) => (
    <Rise index={index}>
      <SheetCard>
        <SectionTitle>{title}</SectionTitle>
        {items.map((item) => {
          const isDone = checked.includes(item);
          return (
            <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: isDone }}
              onPress={() => toggleChecked(item)} style={styles.checkRow}>
              <Ionicons name={isDone ? 'checkmark-circle' : 'ellipse-outline'} size={26}
                color={isDone ? palette.ok : palette.inkLight} />
              <Text style={[styles.body, { flex: 1 }, isDone ? styles.doneText : null]}>{item}</Text>
            </Pressable>
          );
        })}
      </SheetCard>
    </Rise>
  );
  return (
    <Screen eyebrow="WARMCHECK · HEATING PLAN" title={'Plan: ' + setupTitle(input)}
      sub="Ordered before, while it runs, and at night. Tick steps off; your checklist state is saved on this device."
      refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); }}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.scoreRow}>
            <Text style={styles.score}>{report.score}<Text style={styles.scoreOf}> of 100</Text></Text>
            <BandPill band={report.band} />
          </View>
          <EmberTrail steps={7} danger={report.score / 100} />
          <Text style={styles.headline}>{report.headline}</Text>
          <Text style={styles.body}>{report.saferSetup}</Text>
          <Text style={styles.progress}>{done} of {allItems.length} checklist steps done</Text>
          {done === allItems.length ? <Text style={styles.doneNote}>All done. Recheck whenever furniture moves or a new heater arrives.</Text> : null}
        </GlassCard>
      </Rise>
      {section('Before you switch on', report.before, 1)}
      {section('While it runs', report.during, 2)}
      {section('At night', report.night, 3)}
      <Rise index={4}>
        <GlassCard>
          <SectionTitle>Fix first</SectionTitle>
          <View style={styles.chipRow}>
            {report.fixFirst.map((item) => (
              <View key={item} style={styles.fixPill}>
                <Ionicons name="construct" size={15} color={palette.emberDeep} />
                <Text style={styles.fixText}>{item}</Text>
              </View>
            ))}
          </View>
          <PrimaryButton label="Ask the coach in plain words" onPress={() => router.replace('/coach' as never)} />
          <GhostButton label="Back to heating check" onPress={() => router.replace('/' as never)} />
          <Text style={styles.caption}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' },
  score: { fontFamily: 'Fraunces_800ExtraBold', fontSize: 44, lineHeight: 48, color: palette.ink },
  scoreOf: { fontSize: 15, color: palette.inkSoft },
  headline: { ...type.subtitle, color: palette.ink },
  body: { ...type.body, color: palette.body },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
  progress: { ...type.bodyStrong, color: palette.emberDeep },
  doneNote: { ...type.bodyStrong, color: palette.ok },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 4 },
  doneText: { textDecorationLine: 'line-through', color: palette.inkLight },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fixPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: palette.emberSoft, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8 },
  fixText: { fontWeight: '700', fontSize: 13, color: palette.deep },
});
