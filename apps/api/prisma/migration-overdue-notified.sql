-- Ajoute le champ de notification "échéance dépassée" pour les tâches en retard.
ALTER TABLE "Task" ADD COLUMN "overdueNotifiedAt" TIMESTAMP(3);
