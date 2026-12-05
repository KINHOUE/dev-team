import { request } from './client';

export function subscribeNotifications(
  token: string,
  expoToken: string,
): Promise<{ id: string }> {
  return request('/notifications/subscriptions', {
    method: 'POST',
    token,
    body: { platform: 'mobile', expoToken },
  });
}

export function testNotification(
  token: string,
): Promise<{ sent: number; failed: number; total: number }> {
  return request('/notifications/test', { method: 'POST', token });
}
