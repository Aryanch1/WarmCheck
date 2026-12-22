import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { WarmMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { BAND_LABEL, type RiskBand } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/** Cream sheet resting on an amber under-sheet. */
export function SheetCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.sheetWrap}>
      <View style={styles.sheetUnder} />
      <View style={[styles.sheetCard, shadows.float, style]}>{children}</View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'ember' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'ember' | 'coral' | 'teal' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'teal' ? [palette.deep, palette.deepDark] as const : [palette.ember, palette.emberDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress }: { label: string; icon?: string; selected: boolean; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.12, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? styles.chipSelected : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.deep} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.deep} />
        </Pressable>
        <Text style={styles.stepValue}>{value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.deep} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const BAND_STYLE: Record<RiskBand, { bg: string; fg: string; icon: string }> = {
  low: { bg: palette.okSoft, fg: palette.ok, icon: 'shield-checkmark' },
  guarded: { bg: palette.amberSoft, fg: palette.amberDeep, icon: 'flame-outline' },
  high: { bg: palette.emberSoft, fg: palette.emberDeep, icon: 'flame' },
  severe: { bg: palette.errorSoft, fg: palette.error, icon: 'alert-circle' },
};
export function BandPill({ band }: { band: RiskBand }) {
  const s = BAND_STYLE[band];
  return (
    <View style={[styles.bandPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.bandText, { color: s.fg }]}>{BAND_LABEL[band]} risk</Text>
    </View>
  );
}
export function bandColor(band: RiskBand): string {
  return band === 'severe' ? palette.error : band === 'high' ? palette.ember
    : band === 'guarded' ? palette.amber : palette.ok;
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Hearth arch hero: an arched fireplace outline holding a flame whose
 * height follows the score, beside a room diagram showing the heater,
 * its 3 foot clearance ring, and the nearest furniture. No dial.
 */
export function HearthHero({ score, band, distanceFeet }: { score: number; band: RiskBand; distanceFeet: number }) {
  const color = bandColor(band);
  const flameH = 34 + (score / 100) * 52;
  const sway = useSharedValue(0);
  useEffect(() => { sway.value = withRepeat(withTiming(1, { duration: 2400 }), -1, true); }, [sway]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: -sway.value * 3 }] }));
  const furnX = 196 + Math.min(64, distanceFeet * 13);
  return (
    <View style={styles.hearthWrap}>
      <Svg width={320} height={190} viewBox="0 0 320 190">
        <Path d="M28 178 L28 84 A52 52 0 0 1 132 84 L132 178" stroke={palette.deep} strokeWidth={7} fill={palette.creamSoft} strokeLinecap="round" />
        <Path d={`M80 ${172 - flameH} C 96 ${150 - flameH * 0.35}, 102 146, 102 156 A22 22 0 1 1 58 156 C 58 144, 66 136, 80 ${172 - flameH} Z`} fill={color} />
        <Circle cx={80} cy={160} r={8} fill={palette.amberSoft} />
        <Rect x={44} y={172} width={72} height={7} rx={3.5} fill={palette.clay} />
        <Circle cx={196} cy={128} r={46} stroke={distanceFeet < 3 ? palette.error : palette.ok} strokeWidth={2.5} fill="none" strokeDasharray="5 6" />
        <Rect x={182} y={112} width={28} height={34} rx={6} fill={palette.ember} />
        <Path d="M188 138 L196 124 L204 138" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" />
        <Rect x={furnX} y={104} width={34} height={48} rx={8} fill={palette.claySoft} stroke={palette.clay} strokeWidth={2} />
        <Rect x={furnX + 5} y={112} width={24} height={14} rx={5} fill={palette.clay} opacity={0.55} />
        <Path d="M150 178 L306 178" stroke={palette.line} strokeWidth={3} strokeLinecap="round" />
      </Svg>
      <Animated.View style={[styles.hearthScore, animated]}>
        <Text style={styles.hearthLabel}>HEATING RISK SCORE</Text>
        <Text style={[styles.hearthNumber, { color }]}>{score}<Text style={styles.hearthOf}> of 100</Text></Text>
        <BandPill band={band} />
        <Text style={styles.hearthNote}>Dashed ring is the 3 foot zone. Furniture sits {distanceFeet} feet away.</Text>
      </Animated.View>
    </View>
  );
}
/** Ember trail motif: dots warming from amber to ember. */
export function EmberTrail({ steps = 7, danger = 0.5 }: { steps?: number; danger?: number }) {
  const items = Array.from({ length: steps }, (_, i) => i);
  return (
    <Svg width="100%" height={40} viewBox="0 0 320 40" preserveAspectRatio="none">
      <Path d="M6 30 C 90 10, 220 32, 314 12" stroke={palette.muted} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray="1 8" />
      {items.map((i) => {
        const x = 22 + i * (276 / Math.max(1, steps - 1));
        const y = 28 - i * 2.4 + (i % 2 === 0 ? 4 : -4);
        const hot = i / Math.max(1, steps - 1) <= danger;
        return <Circle key={i} cx={x} cy={y} r={4 + i * 0.7} fill={hot ? palette.ember : palette.amber} opacity={0.35 + (i / steps) * 0.6} />;
      })}
    </Svg>
  );
}
/**
 * Custom refresh motif: a flame droplet stretches and charges as it
 * refreshes. On web the header button triggers it; native pull uses
 * the same control through RefreshControl tint.
 */
export function FlameRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
    else t.value = withSpring(0.25, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const flame = useAnimatedStyle(() => ({
    transform: [{ scaleY: 0.85 + t.value * 0.45 }, { scaleX: 1.05 - t.value * 0.18 }],
    opacity: 0.6 + t.value * 0.4,
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh heating check" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={flame}>
          <Ionicons name="flame" size={24} color={palette.ember} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Check', icon: 'flame' },
  { href: '/plan', label: 'Plan', icon: 'list' },
  { href: '/history', label: 'History', icon: 'time' },
  { href: '/settings', label: 'Settings', icon: 'settings-outline' },
];
/** Flat labeled bottom dock, full width with a top rule. Not a floating pill, not top tabs. */
export function BottomDock() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const active = pathname === t.href || (t.href === '/' && pathname === '/index');
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockTab}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? '#FFFFFF' : palette.inkSoft} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Cream screen: header, scroll body, flat bottom dock. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  return (
    <LinearGradient colors={['#FBF3E7', '#F7E8D2', '#FFF8EE']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
        <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
          <View style={styles.headerRow}>
            <WarmMark size={46} fill={0.7} />
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[r.display, styles.headerTitle]}>{title}</Text>
            </View>
            {onRefresh ? <FlameRefresh active={!!refreshing} onPress={onRefresh} /> : null}
          </View>
          {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.ember} colors={[palette.ember, palette.amber]} /> : undefined}>
        <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
      </ScrollView>
      {hideTabs ? null : <BottomDock />}
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#FBF3E7', '#F7E8D2', '#FFF8EE']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>{children}</View>
      <BottomDock />
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>WARMCHECK</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.emberDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 560 },
  body: { paddingTop: 14 },
  dock: { flexDirection: 'row', backgroundColor: palette.glassStrong, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 8, paddingHorizontal: 8 },
  dockTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 },
  dockIcon: { width: 44, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.ember },
  dockText: { fontSize: 12, fontWeight: '700', color: palette.inkSoft },
  dockTextActive: { color: palette.emberDeep },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
  glassInner: { padding: 20, gap: 10 },
  sheetWrap: { position: 'relative' },
  sheetUnder: { position: 'absolute', left: 10, right: 10, bottom: -8, top: 14, borderRadius: radii.card, backgroundColor: palette.amberSoft, opacity: 0.9 },
  sheetCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 10 },
  primaryButton: { minHeight: 56, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.deep },
  chip: { minHeight: 46, borderRadius: radii.pill, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.deep, borderColor: palette.deep },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.deep },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 140 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.emberSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 22, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 13, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: radii.pill, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.amberSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.deepDark },
  bandPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 8 },
  bandText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  hearthWrap: { alignItems: 'center', gap: 6 },
  hearthScore: { alignItems: 'center', gap: 5 },
  hearthLabel: { ...type.label, color: palette.emberDeep },
  hearthNumber: { fontFamily: font.display, fontSize: 52, lineHeight: 56, letterSpacing: -1 },
  hearthOf: { fontSize: 15, color: palette.inkSoft },
  hearthNote: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.7)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.ember },
});
