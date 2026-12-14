/**
 * Whether this deployment is showing illustrative data or real records.
 *
 * The footer carried "Illustrative design data" on every page. Once a database
 * holds real campaigns that sentence is not a caveat but an untruth, and a
 * reader could reasonably rely on it to discount figures that are genuine.
 *
 * So the operator declares it, and the default is the cautious one: an
 * unconfigured deployment keeps the disclaimer. Saying "illustrative" about
 * real data misleads; saying it about illustrative data costs nothing.
 *
 * Set NEXT_PUBLIC_DATA_MODE=live in the environment once the database holds
 * real records. It must be NEXT_PUBLIC_ to reach the client components that
 * render the footer.
 */
export type DataMode = 'live' | 'demo';

export const dataMode: DataMode =
  process.env.NEXT_PUBLIC_DATA_MODE === 'live' ? 'live' : 'demo';

export const showsIllustrativeData = dataMode === 'demo';

/**
 * Real rows, or the illustrative set — depending on what this deployment is.
 *
 * Several screens fell back to design data whenever a real read came back
 * empty, which keeps a showcase looking populated but shows a real user
 * somebody else's documents, messages and notices. A new creator's document
 * centre listed four files they had never uploaded, a Shark Ready blueprint
 * among them.
 *
 * So the fallback is a demo feature now. On a live deployment an empty read
 * stays empty and the screen's empty state does its job.
 */
export function orDesign<T>(real: T[] | undefined, design: T[]): T[] {
  if (real?.length) return real;
  return showsIllustrativeData ? design : (real ?? []);
}
