import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

const app = createApp();
const unique = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Capture le lien envoyé par mail pour récupérer le jeton en test.
const { captured } = vi.hoisted(() => ({
  captured: [] as { email: string; link: string }[],
}));

vi.mock('../lib/mail', () => ({
  sendResetEmail: vi.fn(async (email: string, link: string) => {
    captured.push({ email, link });
  }),
}));

describe('POST /auth/forgot-password + /auth/reset-password', () => {
  beforeEach(() => {
    captured.length = 0;
  });

  it('réinitialise le mot de passe (flux complet)', async () => {
    const email = `reset-${unique()}@example.com`;
    await request(app).post('/auth/register').send({ email, password: 'password123' });

    const forgot = await request(app).post('/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);

    expect(captured.length).toBe(1);
    const token = new URL(captured[0].link).searchParams.get('token');
    expect(token).toBeTruthy();

    const reset = await request(app)
      .post('/auth/reset-password')
      .send({ token, password: 'nouveaumdp123' });
    expect(reset.status).toBe(200);

    const loginNew = await request(app)
      .post('/auth/login')
      .set('X-Client', 'mobile')
      .send({ email, password: 'nouveaumdp123' });
    expect(loginNew.status).toBe(200);

    const loginOld = await request(app)
      .post('/auth/login')
      .send({ email, password: 'password123' });
    expect(loginOld.status).toBe(401);
  });

  it('ne permet pas de réutiliser le même jeton (400)', async () => {
    const email = `reuse-${unique()}@example.com`;
    await request(app).post('/auth/register').send({ email, password: 'password123' });
    await request(app).post('/auth/forgot-password').send({ email });

    const token = new URL(captured[0].link).searchParams.get('token')!;
    const first = await request(app)
      .post('/auth/reset-password')
      .send({ token, password: 'premier123' });
    expect(first.status).toBe(200);

    const second = await request(app)
      .post('/auth/reset-password')
      .send({ token, password: 'second123' });
    expect(second.status).toBe(400);
  });

  it('refuse un jeton invalide (400)', async () => {
    const res = await request(app)
      .post('/auth/reset-password')
      .send({ token: 'f'.repeat(64), password: 'nouveaumdp123' });
    expect(res.status).toBe(400);
  });

  it("répond de façon neutre pour un email inconnu (200, pas d'email envoyé)", async () => {
    const res = await request(app)
      .post('/auth/forgot-password')
      .send({ email: `inconnu-${unique()}@example.com` });
    expect(res.status).toBe(200);
    expect(captured.length).toBe(0);
  });

  it('refuse un mot de passe trop court à la réinitialisation (400)', async () => {
    const email = `short-${unique()}@example.com`;
    await request(app).post('/auth/register').send({ email, password: 'password123' });
    await request(app).post('/auth/forgot-password').send({ email });

    const token = new URL(captured[0].link).searchParams.get('token')!;
    const res = await request(app).post('/auth/reset-password').send({ token, password: 'court' });
    expect(res.status).toBe(400);
  });
});
