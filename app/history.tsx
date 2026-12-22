import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BandPill, GhostButton, GlassCard, Rise, Screen, SectionTitle } from '@/components/ui';
import { assessHeat } from '@/lib/warm';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { HEATER_LABEL, OVERNIGHT_LABEL, dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { savedSetups, history, loadSetup, deleteSetup, reuseHistory, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);
  return (
    <Screen eyebrow="WARMCHECK · HISTORY" title="Saved setups and history"
      sub="Selections start fresh every visit. Saved setups and past checks stay here for one tap reuse.">
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>Saved setups</SectionTitle>
          {savedSetups.length === 0 ? (
            <Text style={styles.body}>No saved setups yet. Run a heating check and tap Save this setup.</Text>
          ) : savedSetups.map((setup) => {
            const report = assessHeat(setup);
            return (
              <View key={setup.id} style={styles.row}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{setup.roomName}</Text>
                  <Text style={styles.body}>
                    {HEATER_LABEL[setup.heaterType]} · {setup.roomSqFt} sq ft · {setup.distanceFeet} feet clear · {OVERNIGHT_LABEL[setup.overnight]} · saved {dateLabel(setup.savedAt)}
                  </Text>
                  <BandPill band={report.band} />
                </View>
                <View style={styles.actions}>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => { loadSetup(setup, setup.roomName); router.replace('/' as never); }}>
                    <Text style={styles.smallBtnText}>Use</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => { deleteSetup(setup.id); setNote('Deleted saved setup: ' + setup.roomName + '.'); }}>
                    <Text style={[styles.smallBtnText, { color: palette.error }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>Past checks</SectionTitle>
          {history.length === 0 ? (
            <Text style={styles.body}>No history yet. Heating checks, saved setups and coach drafts will appear here.</Text>
          ) : history.map((entry) => (
            <Pressable key={entry.id} accessibilityRole="button" style={styles.histRow}
              onPress={() => {
                if (reuseHistory(entry)) { setNote('Reused: ' + entry.title + '. Opening the check.'); router.replace('/' as never); }
                else setNote('That entry has no setup to reload.');
              }}>
              <Text style={[styles.body, { flex: 1 }]}>{entry.title}</Text>
              <Text style={styles.histTime}>{dateLabel(entry.at)} {timeLabel(entry.at)}</Text>
            </Pressable>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  note: { ...type.bodyStrong, color: palette.emberDeep },
  body: { ...type.body, color: palette.body },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: palette.line },
  name: { ...type.bodyStrong, color: palette.ink },
  actions: { gap: 8, justifyContent: 'center' },
  smallBtn: { minHeight: 44, minWidth: 72, borderRadius: 999, borderWidth: 1.5, borderColor: palette.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, backgroundColor: palette.surface },
  smallBtnText: { fontWeight: '700', fontSize: 14, color: palette.deep },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1, borderTopColor: palette.line },
  histTime: { ...type.caption, color: palette.inkLight },
});
