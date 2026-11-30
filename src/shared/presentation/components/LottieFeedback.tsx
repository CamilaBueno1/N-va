import { ActivityIndicator, Platform, View } from 'react-native';
import { useState, type ReactNode } from 'react';
import LottieView from 'lottie-react-native';
import { useIsFocused } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { colors } from '../theme/theme';

export function LottieFeedback({
  source,
  size = 180,
  loop = false,
  fallback,
}: {
  source: React.ComponentProps<typeof LottieView>['source'];
  size?: number;
  loop?: boolean;
  fallback?: ReactNode;
}) {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const [loaded, setLoaded] = useState(false);

  if (!focused) {
    return <View style={{ width: size, height: size }} />;
  }

  if (reduceMotion) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {fallback ?? (loop ? <ActivityIndicator color={colors.action} /> : null)}
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {!loaded && fallback ? <View style={{ position: 'absolute' }}>{fallback}</View> : null}
      {Platform.OS === 'web' ? null : (
        <LottieView source={source} autoPlay loop={loop} onAnimationLoaded={() => setLoaded(true)} style={{ width: size, height: size }} />
      )}
    </View>
  );
}
