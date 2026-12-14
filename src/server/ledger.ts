import { Types } from 'mongoose';
import { connectToDatabase } from './db';
import { Transaction } from './models';

/*
 * Mongoose casts a string id to an ObjectId in find(), but not inside an
 * aggregation pipeline: there, a $match on a string silently matches nothing
 * and the sum comes back as zero rather than as an error. Every id entering a
 * pipeline is cast here, once.
 */
function oid(id: unknown) {
  if (id instanceof Types.ObjectId) return id;
  const s = String(id);
  return Types.ObjectId.isValid(s) ? new Types.ObjectId(s) : null;
}

function oids(ids: unknown[]) {
  return ids.map(oid).filter((x): x is Types.ObjectId => x !== null);
}

/**
 * Reading the ledger.
 *
 * Deployed capital, principal repaid and investor earnings are sums of
 * entries, never stored totals. Every helper here answers one question with
 * one grouped query, so a screen showing a dozen positions still costs a
 * single round trip.
 *
 * Only settled entries count as money that has moved. A pending capital call
 * has been announced, not paid, and counting it would overstate both what the
 * campaign holds and what the investor has parted with.
 */
export type LedgerTotals = {
  deployed: number;
  repaid: number;
  earnings: number;
};

const EMPTY: LedgerTotals = { deployed: 0, repaid: 0, earnings: 0 };

const SUMS = {
  deployed: { $sum: { $cond: [{ $eq: ['$kind', 'Capital call'] }, '$amount', 0] } },
  repaid: { $sum: { $cond: [{ $eq: ['$kind', 'Principal repayment'] }, '$amount', 0] } },
  earnings: { $sum: { $cond: [{ $eq: ['$kind', 'Investor earnings'] }, '$amount', 0] } },
} as const;

type Row = LedgerTotals & { _id: unknown };

async function group(match: Record<string, unknown>, by: string) {
  await connectToDatabase();
  const rows = await Transaction.aggregate<Row>([
    { $match: { ...match, status: 'Settled' } },
    { $group: { _id: by, ...SUMS } },
  ]);
  return new Map<string, LedgerTotals>(
    rows.map((r) => [
      String(r._id),
      { deployed: r.deployed, repaid: r.repaid, earnings: r.earnings },
    ]),
  );
}

/** Per position, for a positions table. */
export function ledgerByCommitment(commitmentIds: unknown[]) {
  return group({ commitment: { $in: oids(commitmentIds) } }, '$commitment');
}

/** Per campaign, for a syndicate's deployed figure. */
export function ledgerByCampaign(campaignIds: unknown[]) {
  return group({ campaign: { $in: oids(campaignIds) } }, '$campaign');
}

/** One investor's totals across every position they hold. */
export async function ledgerForInvestor(investorId: string): Promise<LedgerTotals> {
  const byInvestor = await group({ investor: oid(investorId) }, '$investor');
  return byInvestor.get(String(investorId)) ?? EMPTY;
}

/** One campaign's totals across every participant. */
export async function ledgerForCampaign(campaignId: unknown): Promise<LedgerTotals> {
  const byCampaign = await ledgerByCampaign([campaignId]);
  return byCampaign.get(String(campaignId)) ?? EMPTY;
}

export function totalsOf(map: Map<string, LedgerTotals>, id: unknown): LedgerTotals {
  return map.get(String(id)) ?? EMPTY;
}

export { EMPTY as EMPTY_TOTALS };
