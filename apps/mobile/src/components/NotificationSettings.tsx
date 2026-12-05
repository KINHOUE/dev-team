import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme';
import { Button } from './Button';
import { getExpoPushToken, requestPushPermission } from '../lib/push';
import { subscribeNotifications } from '../api/notifications';

export function NotificationSettings() {
  const { token } = useAuth();
  const { theme } = useTheme();
  const t = theme.colors;
  const [busy, setBusy] = useState(false);

  const activate = async () => {
    if (!token) return;
    setBusy(true);
    try {
      const granted = await requestPushPermission();
      if (!granted) {
        Alert.alert(
          'Notifications refusées',
          'Autorisez les notifications dans les réglages de votre téléphone.',
        );
        return;
      }
      const expoToken = await getExpoPushToken();
      if (!expoToken) {
        Alert.alert(
          'Build EAS requis',
          'Les notifications à distance nécessitent un build EAS (expo-notifications ne fonctionne pas dans Expo Go). Configurez EAS puis reconstruisez l’application.',
        );
        return;
      }
      await subscribeNotifications(token, expoToken);
      Alert.alert(
        'Notifications activées',
        'Vous recevrez les rappels d’échéance et les alertes de budget.',
      );
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Activation impossible');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={{
        gap: theme.space.sm,
        backgroundColor: t.surface,
        borderColor: t.border,
        borderWidth: 1,
        borderRadius: theme.radii.lg,
        padding: theme.space.md,
      }}
    >
      <Text style={{ color: t.text, fontSize: theme.fontSizes.base, fontWeight: theme.fontWeights.bold }}>
        Notifications
      </Text>
      <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>
        Recevez les rappels d'échéance de tâches et les alertes de dépassement de budget.
      </Text>
      <Button title={busy ? '…' : 'Activer les notifications'} onPress={activate} loading={busy} />
    </View>
  );
}
