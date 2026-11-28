import { Stack } from 'expo-router';
import { useNuvaTheme } from '../../src/core/theme';

export default function AuthLayout() {
  const { palette } = useNuvaTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: palette.background[0] },
      }}
    />
  );
}
