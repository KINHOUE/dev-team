import { useState, type FormEvent } from 'react';
import { Button, Card, Input } from '@dev-team/design-system';
import { ApiError, resetPassword } from '../lib/api';
import EyeIcon from './EyeIcon';

export default function ResetPasswordScreen() {
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Lien invalide</h2>
          <p className="text-sm text-text-muted">
            Ce lien de réinitialisation est incomplet. Faites une nouvelle demande depuis la page de
            connexion.
          </p>
          <Button className="w-full" onClick={() => (window.location.href = '/')}>
            Retour à la connexion
          </Button>
        </Card>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto w-full max-w-sm">
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Mot de passe réinitialisé</h2>
          <p className="text-sm text-text-muted">
            Votre mot de passe a été changé. Vous pouvez maintenant vous connecter.
          </p>
          <Button className="w-full" onClick={() => (window.location.href = '/')}>
            Aller à la connexion
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <Card padding="lg" className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold">Nouveau mot de passe</h2>
          <p className="text-sm text-text-muted">
            Choisissez un nouveau mot de passe pour votre compte.
          </p>
        </div>

        {error && (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            label="Nouveau mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="new-password"
            minLength={8}
            required
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="text-text-muted transition-colors hover:text-text"
                tabIndex={-1}
              >
                <EyeIcon crossed={showPassword} />
              </button>
            }
          />
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? '…' : 'Réinitialiser le mot de passe'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
