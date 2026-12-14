import { Counter } from './models/Counter';

/** Where each series starts, so references do not begin at 1 on a new install. */
const START: Record<string, number> = {
  MSG: 2040,
  PA: 3306,
  AUD: 8841,
  FA: 1200,
  CMT: 4400,
  TXN: 7700,
  DOC: 4400,
  FAP: 1200,
  SRB: 900,
  IOI: 6200,
  /* Campaign-level ledger and the movements a release or a run writes. */
  TRN: 2030,
  COL: 3180,
  DST: 3182,
  CAL: 3164,
  RPY: 3182,
  FEE: 300,
  SET: 118,
};

/**
 * The next reference in a series: MSG-2041, PA-3307.
 *
 * Atomic, so two submissions arriving together cannot be given the same one.
 */
export async function nextRef(prefix: keyof typeof START | string): Promise<string> {
  const doc = await Counter.findByIdAndUpdate(
    prefix,
    { $inc: { seq: 1 }, $setOnInsert: {} },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();

  const base = START[prefix] ?? 1000;
  return `${prefix}-${base + (doc?.seq ?? 1)}`;
}
