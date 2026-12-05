import { env } from '../config/env';
import { prisma } from './prisma';
import { currentMonth, monthBounds } from './month';

// web-push est chargé à la demande (require CommonJS) pour ne pas exécuter son
// code au démarrage de la fonction serverless. Version épinglée à 3.x (CommonJS) :
// la 4.x est publiée en ESM-only et ne se charge pas sous @vercel/node (CommonJS).
interface WebPushLib {
  setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
  sendNotification(subscription: unknown, payload: string): Promise<unknown>;
}

let webPushLib: WebPushLib | null = null;

function getWebPush(): WebPushLib {
  if (!webPushLib) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('web-push') as WebPushLib;
    if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
      mod.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
    }
    webPushLib = mod;
  }
  return webPushLib;
}

export interface NotificationPayload {
  title: string;
  body: string;
  url?: string;
}

export interface WebPushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface SubscriptionLike {
  platform: string;
  endpoint: string | null;
  p256dh: string | null;
  auth: string | null;
  expoToken: string | null;
}

export function isWebPushConfigured(): boolean {
  return Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);
}

export async function sendWebPush(
  target: WebPushTarget,
  payload: NotificationPayload,
): Promise<void> {
  await getWebPush().sendNotification(
    {
      endpoint: target.endpoint,
      keys: { p256dh: target.p256dh, auth: target.auth },
    },
    JSON.stringify(payload),
  );
}

export async function sendExpoPush(
  expoToken: string,
  payload: NotificationPayload,
): Promise<void> {
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: expoToken,
      title: payload.title,
      body: payload.body,
      sound: 'default',
      ...(payload.url ? { data: { url: payload.url } } : {}),
    }),
  });
  if (!res.ok) {
    throw new Error(`Expo push a répondu ${res.status}`);
  }
}

// Envoie la notification au bon transport selon la plateforme de l'abonnement.
export async function dispatchSubscription(
  sub: SubscriptionLike,
  payload: NotificationPayload,
): Promise<void> {
  if (sub.platform === 'mobile' && sub.expoToken) {
    return sendExpoPush(sub.expoToken, payload);
  }
  if (sub.platform === 'web' && sub.endpoint && sub.p256dh && sub.auth) {
    return sendWebPush(
      { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
      payload,
    );
  }
  throw new Error('Abonnement incomplet');
}

// Envoie une notification à tous les abonnements d'un utilisateur.
export async function notifyUser(
  userId: string,
  payload: NotificationPayload,
): Promise<{ sent: number; failed: number }> {
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  const results = await Promise.allSettled(subs.map((s) => dispatchSubscription(s, payload)));
  return {
    sent: results.filter((r) => r.status === 'fulfilled').length,
    failed: results.filter((r) => r.status === 'rejected').length,
  };
}

// Conseils financiers aléatoires envoyés quotidiennement.
const FINANCIAL_TIPS = [
  "Mieux gérer tes finances t'évite bien des soucis. 💪",
  'Épargner un peu chaque mois, c\'est déjà gagner. 🌱',
  'Un budget maîtrisé, c\'est la liberté d\'esprit. ✨',
  'Chaque franc économisé est un pas vers tes objectifs. 🎯',
  'Suivre ses dépenses, c\'est reprendre le contrôle. 📊',
  "Les petites économies d'aujourd'hui font les grands projets de demain. 🏆",
  "Comparer avant d'acheter, c'est déjà économiser. 🧠",
  "Un achat réfléchi vaut mieux qu'un regret coûteux. 🛒",
  'Prévoir un budget, c\'est éviter les surprises. 📅',
  'Tes finances te remercieront plus tard. 🙌',
];

// Envoie un conseil financier aléatoire à chaque utilisateur abonné.
export async function sendDailyFinancialTip(): Promise<{ sent: number; failed: number }> {
  const tip = FINANCIAL_TIPS[Math.floor(Math.random() * FINANCIAL_TIPS.length)];
  const users = await prisma.pushSubscription.findMany({
    distinct: ['userId'],
    select: { userId: true },
  });
  let sent = 0;
  let failed = 0;
  for (const { userId } of users) {
    const result = await notifyUser(userId, {
      title: '💡 Astuce finance',
      body: tip,
    });
    sent += result.sent;
    failed += result.failed;
  }
  return { sent, failed };
}

// Vérifie les tâches : rappel une heure avant l'échéance, puis signalement des
// tâches dont l'échéance est dépassée. Marque les champs de notification pour ne
// pas renvoyer le même signal à chaque exécution.
export async function runDueTaskCheck(
  userId?: string,
): Promise<{ notified: number; failed: number }> {
  const now = new Date();
  const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);

  // 1. Rappel une heure avant l'échéance.
  const dueTasks = await prisma.task.findMany({
    where: {
      done: false,
      dueAt: { not: null, gte: now, lte: inOneHour },
      dueNotifiedAt: null,
      ...(userId ? { userId } : {}),
    },
  });

  // 2. Tâches dont l'échéance est dépassée et pas encore faites.
  const overdueTasks = await prisma.task.findMany({
    where: {
      done: false,
      dueAt: { not: null, lt: now },
      overdueNotifiedAt: null,
      ...(userId ? { userId } : {}),
    },
  });

  let notified = 0;
  let failed = 0;

  for (const task of dueTasks) {
    const result = await notifyUser(task.userId, {
      title: 'Rappel de tâche ⏰',
      body: `« ${task.title} » arrive à échéance dans moins d'une heure.`,
    });
    notified += result.sent;
    failed += result.failed;
    await prisma.task.update({
      where: { id: task.id },
      data: { dueNotifiedAt: new Date() },
    });
  }

  for (const task of overdueTasks) {
    const result = await notifyUser(task.userId, {
      title: 'Tâche en retard ⏳',
      body: `« ${task.title} » a dépassé son échéance et n'est pas encore faite.`,
    });
    notified += result.sent;
    failed += result.failed;
    await prisma.task.update({
      where: { id: task.id },
      data: { overdueNotifiedAt: new Date() },
    });
  }

  return { notified, failed };
}

// Vérifie si une nouvelle dépense fait franchir le budget global du mois, et
// notifie l'utilisateur une seule fois, au moment du franchissement.
export async function notifyBudgetOverrunOnExpense(
  userId: string,
  expenseDate: Date,
  newAmountCents: number,
): Promise<boolean> {
  const month = currentMonth(expenseDate);
  const { start, end } = monthBounds(month);

  const globalBudget = await prisma.budget.findFirst({
    where: { userId, month, categoryId: null },
  });
  if (!globalBudget) return false;

  const totalAgg = await prisma.expense.aggregate({
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amountCents: true },
  });
  const total = totalAgg._sum.amountCents ?? 0;
  const before = total - newAmountCents;

  if (before <= globalBudget.amountCents && total > globalBudget.amountCents) {
    await notifyUser(userId, {
      title: 'Budget dépassé 🚨',
      body: 'Vos dépenses du mois dépassent votre budget global.',
    });
    return true;
  }
  return false;
}
