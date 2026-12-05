import { env } from '../config/env';

// Envoie l'email de réinitialisation de mot de passe.
// Si RESEND_API_KEY n'est pas configurée (dev/test), le lien est journalisé.
export async function sendResetEmail(email: string, link: string): Promise<void> {
  if (!env.RESEND_API_KEY) {
    // eslint-disable-next-line no-console
    console.log(`[reset-password] Lien de réinitialisation pour ${email} : ${link}`);
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: env.RESEND_FROM,
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `<p>Bonjour,</p><p>Vous avez demandé la réinitialisation de votre mot de passe Mon Budget.</p><p><a href="${link}">Cliquez ici pour définir un nouveau mot de passe</a></p><p>Ce lien expire dans 1 heure. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend a répondu ${res.status}`);
  }
}
