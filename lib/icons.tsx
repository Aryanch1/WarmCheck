import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * WarmCheck mark: a flame droplet inside a hearth arch on deep brown.
 * Fill 0..1 raises the flame.
 */
export function WarmMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const tall = 14 + fill * 12;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={18} fill={palette.deep} />
      <Path d="M16 54 L16 30 A16 16 0 0 1 48 30 L48 54" stroke={palette.ice} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <Path d={`M32 ${54 - tall} C 38 ${46 - tall * 0.4}, 40 44, 40 48 A8 8 0 1 1 24 48 C 24 43, 27 40, 32 ${54 - tall} Z`} fill={palette.ember} />
      <Circle cx={32} cy={49} r={3.2} fill={palette.amberSoft} />
      <Circle cx={14} cy={14} r={2} fill={palette.ice} opacity={0.9} />
      <Circle cx={52} cy={18} r={1.6} fill={palette.ice} opacity={0.6} />
    </Svg>
  );
}
export const LoopMark = WarmMark;
export const StepMark = WarmMark;
