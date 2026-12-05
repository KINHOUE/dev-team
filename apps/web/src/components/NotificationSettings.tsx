import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '@dev-team/design-system';
import {
  isPushSupported,
  requestPermission,
  subscribeToPush,
  unsubscribeFromPush,
} from '../lib/push';
import {
  deleteNotificationSubscription,
  listNotificationSubscriptions,
  subscribeNotifications,
} from '../lib/api';

type Status = 'loading' | 'unsupported' | 'denied' | 'inactive' | 'active';

export default function NotificationSettings() {
  const [status, setStatus] = useState<Status>('loading');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Au montage : détermine l'état (support, permission, abonnement existant).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isPushSupported()) {
        if (!cancelled) setStatus('unsupported');
        return;
      }
      if (Notification.permission === 'denied') {
        if (!cancelled) setStatus('denied');
        return;
      }
      try {
        const subs = await listNotificationSubscriptions();
        if (cancelled) return;
        setStatus(subs.some((s) => s.platform === 'web') ? 'active' : 'inactive');
      } catch {
        if (!cancelled) setStatus('inactive');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activate = useCallback(async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const permission = await requestPermission();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }
      const sub = await subscribeToPush();
      if (!sub) {
        setError('Abonnement impossible (clé VAPID absente ou navigateur non supporté).');
        return;
      }
      await subscribeNotifications({
        platform: 'web',
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
      });
      setStatus('active');
      setMessage('Notifications activées.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de l’activation');
    } finally {
      setBusy(false);
    }
  }, []);

  const deactivate = useCallback(async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      // Supprime les abonnements web côté serveur, puis côté navigateur.
      const subs = await listNotificationSubscriptions();
      await Promise.all(
        subs
          .filter((s) => s.platform === 'web')
          .map((s) => deleteNotificationSubscription(s.id)),
      );
      await unsubscribeFromPush();
      setStatus('inactive');
      setMessage('Notifications désactivées.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de la désactivation');
    } finally {
      setBusy(false);
    }
  }, []);

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div>
        <h2 className="text-sm font-semibold">Notifications</h2>
        <p className="text-xs text-text-muted">
          Recevez les rappels d'échéance de tâches et les alertes de dépassement de budget.
        </p>
      </div>

      {status === 'loading' && <p className="text-xs text-text-muted">Vérification…</p>}

      {status === 'unsupported' && (
        <p className="text-xs text-text-muted">
          Votre navigateur ne prend pas en charge les notifications push.
        </p>
      )}

      {status === 'denied' && (
        <p className="text-xs text-warning">
          Les notifications sont bloquées par le navigateur. Autorisez-les dans les réglages du
          site (icône cadenas → Notifications → Autoriser).
        </p>
      )}

      {(status === 'inactive' || status === 'active') && (
        <div className="flex flex-wrap items-center gap-2">
          {status === 'inactive' ? (
            <Button onClick={() => void activate()} disabled={busy}>
              {busy ? 'Activation…' : 'Activer les notifications'}
            </Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => void deactivate()} disabled={busy}>
                {busy ? 'Désactivation…' : 'Désactiver'}
              </Button>
            </>
          )}
        </div>
      )}

      {message && <p className="text-xs text-success">{message}</p>}
      {error && <p className="text-sm text-danger">{error}</p>}
    </Card>
  );
}
