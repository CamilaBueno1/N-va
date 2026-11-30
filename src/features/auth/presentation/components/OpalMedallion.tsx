import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

export function OpalMedallion() {
  return (
    <View pointerEvents="none" style={styles.frame}>
      <Image
        source={require('../../../../../assets/brand/nuva-opal.png')}
        contentFit="cover"
        contentPosition={{ top: '38%' }}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: 98, height: 98, borderRadius: 49, borderColor: 'rgba(255,255,255,.87)', borderWidth: 2, backgroundColor: '#D9BAD0', overflow: 'hidden' },
  image: { width: '100%', height: '100%', transform: [{ scale: 1.08 }] },
});
