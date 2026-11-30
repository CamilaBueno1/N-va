import { StyleSheet, Text, View } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { redirectAfterLogout } from '../../../../core/router';
import { typographyTokens, useNuvaTheme } from '../../../../core/theme';
import { PrimaryButton } from '../../../../core/widgets';
import { container } from '../../../../di/container';
import { NovaLogo } from '../../../../shared/presentation/components/NovaLogo';
import { useSessionStore } from '../store/sessionStore';

export function AccountBar() {
  const { palette } = useNuvaTheme();
  const clear = useSessionStore((state) => state.clear);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    if (closing) return;
    setClosing(true);
    setError('');
    try {
      await container.auth.logout.execute();
      clear();
      redirectAfterLogout();
    } catch {
      setError('No pudimos cerrar la sesión. Inténtalo de nuevo.');
      setClosing(false);
    }
  }

  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <View style={styles.brand}>
          <NovaLogo size={20} tint={palette.secondary} />
          <Text style={[styles.brandWord, { color: palette.ink }]}>NÜVA</Text>
        </View>
        <PrimaryButton
          variant="crystal"
          label="Cerrar sesión"
          loading={closing}
          leading={<LogOut size={16} color={palette.secondary} />}
          onPress={() => void logout()}
        />
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: palette.errorText }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 6, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brandWord: { fontFamily: typographyTokens.displayFont, fontSize: 15, letterSpacing: 2.8 },
});
