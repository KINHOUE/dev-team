import { z } from 'zod';

export const subscribeSchema = z
  .object({
    platform: z.enum(['web', 'mobile']),
    // Web Push (VAPID)
    endpoint: z.string().min(1).optional(),
    p256dh: z.string().min(1).optional(),
    auth: z.string().min(1).optional(),
    // Mobile (Expo)
    expoToken: z.string().min(1).optional(),
  })
  .refine(
    (data) =>
      data.platform === 'web'
        ? Boolean(data.endpoint && data.p256dh && data.auth)
        : Boolean(data.expoToken),
    {
      message:
        'Abonnement web : endpoint, p256dh et auth requis. Mobile : expoToken requis.',
    },
  );
