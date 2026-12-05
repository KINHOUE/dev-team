import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

const app = createApp();
const unique = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function register() {
  const email = `notif-${unique()}@example.com`;
  const password = 'password123';
  // L'inscription ne renvoie plus de jeton : on établit la session via login.
  await request(app).post('/auth/register').send({ email, password });
  const loginRes = await request(app)
    .post('/auth/login')
    .set('X-Client', 'mobile')
    .send({ email, password });
  return { token: loginRes.body.token as string };
}

const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('Notifications push', () => {
  it('exige une authentification (401)', async () => {
    expect((await request(app).get('/notifications/subscriptions')).status).toBe(401);
    expect((await request(app).post('/notifications/subscriptions')).status).toBe(401);
  });

  it('abonne, liste puis désabonne (web)', async () => {
    const { token } = await register();
    const auth = authHeader(token);

    const sub = await request(app)
      .post('/notifications/subscriptions')
      .set(auth)
      .send({
        platform: 'web',
        endpoint: 'https://push.example.com/endpoint',
        p256dh: 'p256dh-key',
        auth: 'auth-key',
      });
    expect(sub.status).toBe(201);
    expect(sub.body.id).toBeTruthy();
    expect(sub.body.platform).toBe('web');

    const list = await request(app).get('/notifications/subscriptions').set(auth);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].platform).toBe('web');
    // Les clés de chiffrement ne doivent jamais fuiter vers le client.
    expect(list.body[0].p256dh).toBeUndefined();
    expect(list.body[0].auth).toBeUndefined();

    const del = await request(app)
      .delete(`/notifications/subscriptions/${sub.body.id}`)
      .set(auth);
    expect(del.status).toBe(204);

    const after = await request(app).get('/notifications/subscriptions').set(auth);
    expect(after.body).toHaveLength(0);
  });

  it('refuse un abonnement web incomplet (400)', async () => {
    const { token } = await register();
    const res = await request(app)
      .post('/notifications/subscriptions')
      .set(authHeader(token))
      .send({ platform: 'web', endpoint: 'https://push.example.com/x' });
    expect(res.status).toBe(400);
  });

  it('refuse un abonnement mobile sans expoToken (400)', async () => {
    const { token } = await register();
    const res = await request(app)
      .post('/notifications/subscriptions')
      .set(authHeader(token))
      .send({ platform: 'mobile' });
    expect(res.status).toBe(400);
  });

  it('accepte un abonnement mobile avec expoToken (201)', async () => {
    const { token } = await register();
    const res = await request(app)
      .post('/notifications/subscriptions')
      .set(authHeader(token))
      .send({ platform: 'mobile', expoToken: 'ExponentPushToken[xxxxxxxx]' });
    expect(res.status).toBe(201);
    expect(res.body.platform).toBe('mobile');
  });

  it('envoie un test sans abonnement (total 0)', async () => {
    const { token } = await register();
    const res = await request(app).post('/notifications/test').set(authHeader(token));
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
    expect(res.body.sent).toBe(0);
  });

  it('endpoint cron refusé sans secret (401)', async () => {
    const res = await request(app).post('/notifications/check');
    expect(res.status).toBe(401);
  });

  it('isole les abonnements entre utilisateurs', async () => {
    const { token: tokenA } = await register();
    const { token: tokenB } = await register();

    const sub = await request(app)
      .post('/notifications/subscriptions')
      .set(authHeader(tokenA))
      .send({
        platform: 'web',
        endpoint: 'https://push.example.com/a',
        p256dh: 'p256dh-a',
        auth: 'auth-a',
      });
    expect(sub.status).toBe(201);

    const listB = await request(app)
      .get('/notifications/subscriptions')
      .set(authHeader(tokenB));
    expect(listB.body).toHaveLength(0);
  });
});
