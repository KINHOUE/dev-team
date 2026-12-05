import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useTheme } from '../theme';
import { forgotPassword } from '../api/auth';

export default function ForgotPasswordScreen() {
  const { theme } = useTheme();
  const t = theme.colors;

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const { message } = await forgotPassword(email.trim());
      setNotice(message);
      setEmail('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Envoi impossible');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: theme.space.md,
          gap: theme.space.md,
        }}
      >
        <Text
          style={{
            color: t.text,
            fontSize: theme.fontSizes.xxl,
            fontWeight: theme.fontWeights.bold,
          }}
        >
          Mot de passe oublié
        </Text>
        <Text style={{ color: t.textMuted, fontSize: theme.fontSizes.sm }}>
          Saisissez votre email : nous vous enverrons un lien de réinitialisation.
        </Text>
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="vous@exemple.com"
        />
        {error ? <Text style={{ color: t.danger, fontSize: theme.fontSizes.sm }}>{error}</Text> : null}
        {notice ? <Text style={{ color: t.success, fontSize: theme.fontSizes.sm }}>{notice}</Text> : null}
        <Button title="Envoyer le lien" onPress={onSubmit} loading={submitting} />
        <Link href="/login" style={{ color: t.accentMuted, textAlign: 'center' }}>
          Retour à la connexion
        </Link>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
