import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GlassCard, PrimaryButton, Rise, Screen, SectionTitle } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { assessHeat, setupTitle } from '@/lib/warm';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, DISCLAIMER, type CoachKind, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const { input, recordHistory } = useApp();
  const [kind, setKind] = useState<CoachKind>('plan');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const report = useMemo(() => assessHeat(input), [input]);
  const run = async () => {
    setBusy(true);
    try {
      const res = await coachMessage(kind, input, note);
      setResult(res);
      recordHistory('Coach draft for ' + setupTitle(input), 'coach', input);
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!question.trim()) return;
    setBusy(true);
    try { setAnswer(await coachAnswer(question.trim(), input)); } finally { setBusy(false); }
  };
  return (
    <Screen eyebrow="WARMCHECK · COACH" title="Plain words coach"
      sub={'For ' + setupTitle(input) + ', currently ' + report.score + ' of 100. ' + DEMO_NOTE}>
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>What do you need?</SectionTitle>
          <View style={styles.chipRow}>
            {COACH_KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Field label="Anything to add? (optional)" placeholder="Nursery next door, landlord supplied heater" value={note} onChangeText={setNote} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Write it for me" onPress={() => void run()} />}
          {result ? (
            <>
              <Badge label={result.source === 'live' ? 'LIVE' : 'DEMO'} tone={result.source} />
              <Text style={styles.body}>{result.message}</Text>
              {result.tips.map((tip) => <Text key={tip} style={styles.tip}>• {tip}</Text>)}
            </>
          ) : null}
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>Ask a heating safety question</SectionTitle>
          <Field label="Your question" placeholder="Can I leave it on overnight?" value={question} onChangeText={setQuestion} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Ask" onPress={() => void ask()} />}
          {answer ? (
            <>
              <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source} />
              <Text style={styles.body}>{answer.text}</Text>
            </>
          ) : null}
          <Text style={styles.caption}>{DISCLAIMER}</Text>
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  body: { ...type.body, color: palette.body },
  tip: { ...type.body, color: palette.inkSoft },
  caption: { ...type.caption, color: palette.inkLight, lineHeight: 17 },
});
