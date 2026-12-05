import { useState, type FormEvent } from 'react';
import { Button, Card, Input } from '@dev-team/design-system';
import { useAuth } from '../context/AuthContext';
import { ApiError, forgotPassword } from '../lib/api';
import EyeIcon from './EyeIcon';

type Mode = 'login' | 'register' | 'forgot';

export default function AuthScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isForgot = mode === 'forgot';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'register') {
        await register(email, password);
      } else {
        const { message } = await forgotPassword(email);
        setNotice(message);
        setPassword('');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      <Card padding="lg" className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            {mode === 'login'
              ? 'Connexion'
              : mode === 'register'
                ? 'Inscription'
                : 'Mot de passe oublié'}
          </h2>
          <p className="text-sm text-text-muted">
            {mode === 'login'
              ? 'Accédez à vos finances et à vos tâches.'
              : mode === 'register'
                ? 'Créez votre compte pour commencer.'
                : 'Saisissez votre email : nous vous enverrons un lien de réinitialisation.'}
          </p>
        </div>

        {error && (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="text-sm text-success" role="status">
            {notice}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            id="email"
            type="email"
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            autoComplete="email"
            required
          />
          {!isForgot && (
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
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
          )}
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="self-end text-sm text-accent-muted hover:underline"
            >
              Mot de passe oublié ?
            </button>
          )}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting
              ? '…'
              : mode === 'login'
                ? 'Se connecter'
                : mode === 'register'
                  ? "S'inscrire"
                  : 'Envoyer le lien'}
          </Button>
        </form>

        <div className="flex flex-col items-start gap-2">
          {mode !== 'forgot' ? (
            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="text-sm text-accent-muted hover:underline"
            >
              {mode === 'login' ? "Pas de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-sm text-accent-muted hover:underline"
            >
              Retour à la connexion
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
