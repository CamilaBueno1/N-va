import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { MessageCircle, ShoppingBag } from 'lucide-react-native';
import Animated, { FadeIn, FadeInDown, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { GlassLights } from '../../../../shared/presentation/components/GlassLights';
import { colors } from '../../../../shared/presentation/theme/theme';

const headphones = require('../../../../../assets/brand/nuva-market-headphones.png');

export function MarketplacePreview({ compact = false, dense = false }: { compact?: boolean; dense?: boolean }) {
  const reducedMotion = useReducedMotion();

  return (
    <View style={[styles.card, compact && styles.compact, dense && styles.dense]}>
      <Image
        source={headphones}
        contentFit="cover"
        contentPosition={{ left: '64%', top: '48%' }}
        priority="high"
        transition={reducedMotion ? 0 : 240}
        style={styles.image}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['#2D1F37', 'rgba(45,31,55,.93)', 'rgba(45,31,55,0)']}
        locations={[0, .34, .81]}
        start={{ x: 0, y: .5 }}
        end={{ x: 1, y: .5 }}
        style={StyleSheet.absoluteFill}
      />
      <GlassLights />
      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(240).reduceMotion(ReduceMotion.System)} style={styles.caption}>
          <ShoppingBag size={12} color={colors.cream} strokeWidth={2} />
          <Text style={styles.captionText}>Consulta de ejemplo</Text>
        </Animated.View>
        <View style={[styles.messages, dense && styles.denseMessages]}>
          <Animated.View entering={FadeInDown.delay(130).duration(300).reduceMotion(ReduceMotion.System)} style={styles.question}>
            <Text style={styles.questionText}>¿Tienes stock?</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(330).duration(300).reduceMotion(ReduceMotion.System)} style={[styles.answer, dense && styles.denseAnswer]}>
            <MessageCircle size={12} color={colors.deepNavy} strokeWidth={2} />
            <Text style={styles.answerText}>Sí, disponible.</Text>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 142, overflow: 'hidden', borderRadius: 22, backgroundColor: '#2D1F37', borderWidth: 1, borderColor: 'rgba(255,238,244,.85)' },
  compact: { minHeight: 112 },
  dense: { minHeight: 72 },
  messages: { gap: 6, alignItems: 'flex-start' },
  denseMessages: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  denseAnswer: { marginLeft: 0 },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '72%', height: '100%' },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 6, paddingHorizontal: 13, paddingVertical: 10, zIndex: 1 },
  caption: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 2 },
  captionText: { color: colors.cream, fontSize: 10, fontFamily: 'Manrope_700Bold' },
  question: { borderRadius: 9, borderBottomLeftRadius: 2, paddingVertical: 5, paddingHorizontal: 9, backgroundColor: 'rgba(245,222,255,.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,.31)' },
  questionText: { color: '#FFF', fontSize: 11, fontFamily: 'Manrope_700Bold' },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 9, borderBottomLeftRadius: 2, paddingVertical: 5, paddingHorizontal: 8, backgroundColor: '#F6DED0', marginLeft: 9 },
  answerText: { color: colors.deepNavy, fontSize: 11, fontFamily: 'Manrope_800ExtraBold' },
});
