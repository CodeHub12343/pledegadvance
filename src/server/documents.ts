import { fileSize } from '@/lib/filesize';
import { connectToDatabase } from './db';
import { DocumentFile } from './models';
import { ago } from './inbox';

export type CreatorDocument = {
  id: string;
  name: string;
  kind: string;
  version: string;
  size: string;
  updated: string;
  status: 'Released' | 'In review' | 'Draft' | 'Rejected';
  ref: string;
};

export async function listCreatorDocuments(ownerId: string): Promise<CreatorDocument[]> {
  await connectToDatabase();

  const docs = await DocumentFile.find({ owner: ownerId }).sort({ updatedAt: -1 }).lean();

  return docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    kind: d.kind,
    version: `v${d.version}`,
    size: fileSize(d.size),
    updated: ago(d.updatedAt),
    status: d.status as CreatorDocument['status'],
    ref: d.ref,
  }));
}
