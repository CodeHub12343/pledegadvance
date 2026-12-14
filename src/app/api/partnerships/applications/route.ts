import { z } from 'zod';
import { badRequest, ok, parseBody, route } from '@/server/api';
import { partnershipTracks } from '@/data/partnerships';
import { trackDetails } from '@/data/partnership-details';
import { PartnershipApplication } from '@/server/models';
import { rateLimit } from '@/server/rate-limit';
import { nextRef } from '@/server/refs';
import { getSessionUser } from '@/server/session';

/*
 * These handlers read the signed-in user, so they can never be prerendered.
 * Saying so here keeps it out of the build's static-generation attempt.
 */
export const dynamic = 'force-dynamic';

const schema = z.object({
  track: z.string().trim().min(1, 'Choose a partnership track.'),
  name: z.string().trim().min(1, 'Tell us your name.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  organisation: z.string().trim().max(200).optional().default(''),
  notes: z.string().trim().max(5000, 'Keep this under 5000 characters.').optional().default(''),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Tick the box to submit this.' }),
  }),
  /** The fields that differ by track layout, as filed. */
  details: z.record(z.string().max(500)).optional().default({}),
});

export const POST = route(async (req: Request) => {
  rateLimit(req, 'partnership');
  const body = await parseBody(req, schema);

  // The ten tracks are editorial, each with its own page. An application can
  // only be for one that exists, so the track is checked here, not trusted.
  const track = partnershipTracks.find((t) => t.slug === body.track);
  if (!track) throw badRequest('That partnership track does not exist.', { track: 'Unknown track.' });

  const layout = trackDetails.find((d) => d.slug === track.slug)?.layout;
  if (!layout) throw badRequest('That partnership track is not open for applications.');

  const user = await getSessionUser();

  const application = await PartnershipApplication.create({
    ref: await nextRef('PA'),
    track: track.slug,
    trackNo: track.no,
    trackName: track.name,
    layout,
    name: body.name,
    email: body.email,
    organisation: body.organisation,
    notes: body.notes,
    consent: body.consent,
    details: body.details,
    submittedBy: user?.id ?? null,
  });

  return ok(
    {
      ref: application.ref,
      track: track.slug,
      trackName: track.name,
      status: application.status,
      // The two windows the track pages themselves promise.
      respondWithin: layout === 'meeting' ? '2 business days' : '5 business days',
    },
    { status: 201 },
  );
});
