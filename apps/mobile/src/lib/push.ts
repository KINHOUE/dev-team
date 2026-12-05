import * as Notifications from 'expo-notifications';

// Demande l'autorisation de notifications. Renvoie true si accordée.
export async function requestPushPermission(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

// Récupère le jeton Expo Push.
// Nécessite un `extra.eas.projectId` dans app.json (via `eas init`) ET un
// dev build EAS : renvoie null sinon (notamment dans Expo Go).
export async function getExpoPushToken(): Promise<string | null> {
  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch {
    return null;
  }
}
