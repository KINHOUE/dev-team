import { useState, type FormEvent } from 'react';
import { Button, Card, Input } from '@dev-team/design-system';
import { adminApi, errorMessage } from './api';
import { Logo } from '../components/ui/Logo';

interface AdminLoginProps {
  onSuccess: () => void;
}

/** Porte d'entrée de l'espace gérant : mot de passe unique, session en cookie httpOnly. */
export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!password) {
      setError('Saisissez le mot de passe gérant.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await adminApi.login(password);
      setPassword('');
      onSuccess();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <Card padding="lg" className="bg-gradient-to-b from-surface-raised to-surface">
        <div className="flex flex-col items-center text-center">
          <Logo className="h-9 w-auto" />
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-muted">
            Espace gérant
          </p>
          <h1 className="mt-4 font-serif text-2xl font-bold text-text">Connexion</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-muted">
            Ventes, clients et gestion du catalogue. Réservé à l’équipe Soleya.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          <Input
            id="admin-password"
            label="Mot de passe"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={error ?? undefined}
            placeholder="••••••••"
          />
          <Button type="submit" size="lg" disabled={submitting} className="w-full font-semibold">
            {submitting ? 'Connexion…' : 'Se connecter'}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-text-muted">
          <a href="/" className="font-medium text-accent-muted underline-offset-2 hover:underline">
            Retour à la boutique
          </a>
        </p>
      </Card>
    </main>
  );
}
