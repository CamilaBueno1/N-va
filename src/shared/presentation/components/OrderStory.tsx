import { View } from 'react-native';
import { PackageCheck } from 'lucide-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { LottieFeedback } from './LottieFeedback';
import { pearlGlass } from '../theme/theme';

const orderAnimation = require('../../../../assets/animations/marketplace-order.json');

export function OrderStory({ size }: { size: number }) {
  const reducedMotion = useReducedMotion();

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {reducedMotion ? (
        <PackageCheck color={pearlGlass.accent} size={size / 3} strokeWidth={1.5} />
      ) : (
        <LottieFeedback source={orderAnimation} size={size} loop />
      )}
    </View>
  );
}
