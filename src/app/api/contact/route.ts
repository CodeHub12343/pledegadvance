import { z } from 'zod';
import { ok, parseBody, route } from '@/server/api';
import { CONTACT_SUBJECTS, ContactMessage } from '@/server/models';
import { rateLimit } from '@/server/rate-limit';
import { nextRef } from '@/server/refs';
import { getSessionUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  subject: z.enum(CONTACT_SUBJECTS),
  name: z.string().trim().min(1, 'Tell us your name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  organisation: z.string().trim().max(200).optional().default(''),
  campaign: z.string().trim().max(200).optional().default(''),
  message: z
    .string()
    .trim()
    .min(20, 'A line or two more would help us route this.')
    .max(5000, 'Keep this under 5000 characters.'),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Tick the consent box to send this.' }),
  }),
});

export const POST = route(async (req: Request) => {
  rateLimit(req, 'contact');
  const body = await parseBody(req, schema);

  // Attributed when they happen to be signed in; the form never asks them to be.
  const user = await getSessionUser();

  const message = await ContactMessage.create({
    ...body,
    ref: await nextRef('MSG'),
    sentBy: user?.id ?? null,
  });

  return ok(
    {
      ref: message.ref,
      subject: message.subject,
      // The two response windows the form's own hint promises.
      respondWithin:
        body.subject === 'partnership' || body.subject === 'investor'
          ? '5 business days'
          : '2 business days',
    },
    { status: 201 },
  );
});
