import { Campaign } from './models';

/** 'Sphere of Kings' → 'sphere-of-kings' */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/**
 * A slug no campaign is using. Two creators may name a campaign the same
 * thing, and the slug is the public address, so the second gets a suffix.
 */
export async function uniqueCampaignSlug(name: string): Promise<string> {
  const base = slugify(name) || 'campaign';
  for (let n = 0; n < 50; n += 1) {
    const candidate = n === 0 ? base : `${base}-${n + 1}`;
    const taken = await Campaign.findOne({ slug: candidate }).select('_id').lean();
    if (!taken) return candidate;
  }
  return `${base}-${Date.now().toString(36)}`;
}
