import { describe, expect, it } from 'vitest';
import { prisma } from '../lib/prisma';
import { runDueTaskCheck, sendDailyFinancialTip } from '../lib/notifications';

const unique = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function createUser() {
  return prisma.user.create({
    data: { email: `tasks-${unique()}@example.com`, passwordHash: 'x' },
  });
}

describe('runDueTaskCheck', () => {
  it("signale les tâches dont l'échéance est dépassée", async () => {
    const user = await createUser();
    const task = await prisma.task.create({
      data: {
        title: 'Tâche en retard',
        userId: user.id,
        dueAt: new Date(Date.now() - 60 * 60 * 1000), // échéance passée
      },
    });

    const result = await runDueTaskCheck(user.id);
    // Aucun abonnement → rien n'est envoyé, mais le marquage a lieu.
    expect(result.notified).toBe(0);
    expect(result.failed).toBe(0);

    const updated = await prisma.task.findUnique({ where: { id: task.id } });
    expect(updated!.overdueNotifiedAt).not.toBeNull();
    expect(updated!.dueNotifiedAt).toBeNull();
  });

  it("rappelle les tâches qui arrivent à échéance dans moins d'une heure", async () => {
    const user = await createUser();
    const task = await prisma.task.create({
      data: {
        title: 'Tâche bientôt due',
        userId: user.id,
        dueAt: new Date(Date.now() + 30 * 60 * 1000), // dans 30 min
      },
    });

    await runDueTaskCheck(user.id);
    const updated = await prisma.task.findUnique({ where: { id: task.id } });
    expect(updated!.dueNotifiedAt).not.toBeNull();
    expect(updated!.overdueNotifiedAt).toBeNull();
  });

  it('ne re-signale pas une tâche déjà notifiée en retard', async () => {
    const user = await createUser();
    const firstMark = new Date(Date.now() - 60 * 1000);
    const task = await prisma.task.create({
      data: {
        title: 'Tâche déjà signalée',
        userId: user.id,
        dueAt: new Date(Date.now() - 60 * 60 * 1000),
        overdueNotifiedAt: firstMark,
      },
    });

    await runDueTaskCheck(user.id);
    const updated = await prisma.task.findUnique({ where: { id: task.id } });
    expect(updated!.overdueNotifiedAt!.getTime()).toBe(firstMark.getTime());
  });
});

describe('sendDailyFinancialTip', () => {
  it('retourne un compteur valide (même sans abonnement)', async () => {
    const result = await sendDailyFinancialTip();
    expect(typeof result.sent).toBe('number');
    expect(typeof result.failed).toBe('number');
    expect(result.sent).toBeGreaterThanOrEqual(0);
    expect(result.failed).toBeGreaterThanOrEqual(0);
  });
});
