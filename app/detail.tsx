import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BandPill, EmberTrail, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { assessHeat, setupTitle } from '@/lib/warm';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { ALARM_LABEL, DISCLAIMER, HEATER_LABEL, OCCUPANT_LABEL, OVERNIGHT_LABEL, VENTILATION_LABEL } from '@/lib/types';

export default function DetailScreen() {
  const router = useRouter();
  const { input } = useApp();
  const report = useMemo(() => assessHeat(input), [input]);
  const rows: [string, string][] = [
    ['Room', setupTitle(input)],
    ['Heater', HEATER_LABEL[input.heaterType]],
    ['Room size', input.roomSqFt + ' sq ft'],
    ['Distance to fabric or furniture', input.distanceFeet + ' feet'],
    ['Smoke alarm', ALARM_LABEL[input.smokeAlarm]],
    ['Carbon monoxide alarm', ALARM_LABEL[input.coAlarm]],
    ['Children and pets', OCCUPANT_LABEL[input.occupants]],
    ['Overnight use', OVERNIGHT_LABEL[input.overnight]],
    ['Ventilation', VENTILATION_LABEL[input.ventilation]],
  ];
  return (
    <Screen eyebrow="WARMCHECK · SETUP DETAIL" title={setupTitle(input)} sub={report.saferSetup}>
      <Rise index={0}>
        <GlassCard>
          <View style={styles.scoreRow}>
            <Text style={styles.score}>{report.score}<Text style={styles.scoreOf}> of 100</Text></Text>
            <BandPill band={report.band} />
          </View>
          <EmberTrail steps={7} danger={report.score / 100} />
          <Text style={styles.headline}>{report.headline}</Text>
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>What you entered</SectionTitle>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={[styles.body, { flex: 1 }]}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
          <SectionTitle>Score working</SectionTitle>
          {report.factors.map((f) => (
            <View key={f.label} style={styles.row}>
              <Text style={[styles.body, { flex: 1 }]}>{f.label}</Text>
              <Text style={[styles.value, { color: f.points > 0 ? palette.emberDeep : palette.ok }]}>
                {f.points > 0 ? '+' : ''}{f.points}
              </Text>
            </View>
          ))}
          <PrimaryButton label="Open the heating plan" onPress={() => router.replace('/plan' as never)} />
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
  value: { ...type.bodyStrong, color: palette.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 38 },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
});
