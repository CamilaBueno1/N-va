import { Component, type ReactNode, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { DotLottieReact, type DotLottie } from '@lottiefiles/dotlottie-react';
import type LottieView from 'lottie-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { colors } from '../theme/theme';

class WebLottieBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function LottieFeedback({
  source,
  size = 180,
  loop = false,
  fallback: suppliedFallback,
}: {
  source: React.ComponentProps<typeof LottieView>['source'];
  size?: number;
  loop?: boolean;
  fallback?: ReactNode;
}) {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const [dotLottie, setDotLottie] = useState<DotLottie | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const tracksFirstFrame = Boolean(suppliedFallback);

  useEffect(() => {
    if (!dotLottie) return;
    const onError = () => setLoadFailed(true);
    const onRender = () => {
      setHasFrame(true);
      dotLottie.removeEventListener('render', onRender);
    };
    dotLottie.addEventListener('loadError', onError);
    if (tracksFirstFrame) dotLottie.addEventListener('render', onRender);
    return () => {
      dotLottie.removeEventListener('loadError', onError);
      dotLottie.removeEventListener('render', onRender);
    };
  }, [dotLottie, tracksFirstFrame]);

  if (!focused) {
    return <View style={{ width: size, height: size }} />;
  }

  if (reduceMotion) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {suppliedFallback ?? (loop ? <ActivityIndicator color={colors.action} /> : null)}
      </View>
    );
  }

  const lottieData =
    typeof source === 'object' && source !== null && !('uri' in source)
      ? JSON.stringify(source)
      : undefined;

  const fallback = suppliedFallback ?? (loop ? <ActivityIndicator color={colors.action} /> : null);

  if (!lottieData || loadFailed) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {fallback}
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {!hasFrame && suppliedFallback ? <View style={{ position: 'absolute' }}>{suppliedFallback}</View> : null}
      <WebLottieBoundary fallback={fallback}>
        <DotLottieReact
          data={lottieData}
          autoplay
          loop={loop}
          dotLottieRefCallback={setDotLottie}
          style={{ width: size, height: size }}
        />
      </WebLottieBoundary>
    </View>
  );
}
