import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme/theme';

export function NovaLogo({ size = 38, tint = colors.navy }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden={true}>
      <Path d="M24 27C15 21 16 12 24 3c8 9 9 18 0 24Z" fill={tint} />
      <Path d="M22 35C13 38 6 30 3 20c12 0 20 5 19 15Zm4 0c9 3 16-5 19-15-12 0-20 5-19 15Z" fill={tint} opacity=".85" />
      <Path d="M24 31v12" stroke={tint} strokeWidth="1.7" strokeLinecap="round" />
    </Svg>
  );
}
