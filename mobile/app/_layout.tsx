import { Stack } from 'expo-router';
import { AuthProvider } from '../src/auth';
import { LanguageProvider } from '../src/i18n';

export default function RootLayout() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </LanguageProvider>
    </AuthProvider>
  );
}
