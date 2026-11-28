import { Stack } from 'expo-router';
import { RequireSession } from '../../../src/features/auth/presentation/components/RequireSession';

export default function SellerLayout() {
  return (
    <RequireSession role="seller">
      <Stack screenOptions={{ headerShown: false }} />
    </RequireSession>
  );
}
