import { useWindowDimensions } from 'react-native';
/**
 * WarmCheck design tokens.
 * Identity: "the hearth arch". Warm amber and ember on cream, Fraunces
 * display serif, flat labeled bottom dock, arched hearth hero with a
 * room diagram. Deliberately unlike StepSafe (ice teal/coral, Plus
 * Jakarta Sans, top segmented tabs, semicircular risk dial).
 */
export const palette = {
  deep: '#3B2314', deepDark: '#241207', creamSoft: '#FBEEDC',
  ember: '#C7501F', emberDeep: '#9A3A12', emberSoft: '#FBE3D3',
  amber: '#D98E1B', amberDeep: '#8F5A08', amberSoft: '#FBEED3',
  clay: '#A65A3A', claySoft: '#F3E0D2',
  ground: '#FBF3E7', groundDeep: '#F3E3CC',
  surface: '#FFFDF8', surfaceSoft: '#FFF8EE',
  ink: '#3B2314', inkSoft: '#6B4A33', inkLight: '#9A7B63',
  body: '#4E3421', muted: '#E8D2B8', line: 'rgba(59, 35, 20, 0.16)',
  ok: '#2E7D4F', okSoft: '#E2F2E4', warn: '#B45309', warnSoft: '#FEF3C7',
  error: '#B42318', errorSoft: '#FDE3E0', success: '#2E7D4F', successSoft: '#E2F2E4',
  glass: 'rgba(255, 251, 242, 0.82)', glassStrong: 'rgba(255, 251, 242, 0.96)',
  teal: '#C7501F', tealDeep: '#9A3A12', tealSoft: '#FBE3D3',
  coral: '#C7501F', coralDeep: '#9A3A12', coralSoft: '#FBE3D3',
  ice: '#E8B25C', iceDeep: '#8F5A08', iceSoft: '#FBEED3', mintSoft: '#FBEEDC',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 30, sheet: 38, pill: 999, input: 16 } as const;
export const font = { display: 'Fraunces_800ExtraBold', displayHeavy: 'Fraunces_800ExtraBold', bold: 'Fraunces_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 41, letterSpacing: -0.4 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 56, letterSpacing: -0.6 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#3B2314', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.13, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#C7501F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.42, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#3B2314', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1000, pad: 30, columns: 4, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 36, columns: 4, twoPane: true, display: type.displayWide };
}
