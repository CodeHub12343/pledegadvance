import { randomUUID } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { HttpError } from './api';

export { fileSize } from '@/lib/filesize';

/**
 * Uploaded files live on disk, deliberately outside `public/`.
 *
 * Investment documents are confidential until an administrator releases
 * them, and anything under `public/` is served to anyone who guesses the
 * name. Every read goes through a route that checks who is asking.
 */
const ROOT = process.env.STORAGE_DIR
  ? resolve(process.env.STORAGE_DIR)
  : resolve(process.cwd(), 'storage', 'documents');

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/** What the upload dialog says it accepts: PDF, DOCX, XLSX — plus PPTX. */
const ALLOWED: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.ms-powerpoint': '.ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
};

export type StoredFile = {
  storedName: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export async function storeUpload(file: File): Promise<StoredFile> {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new HttpError(400, 'invalid', 'Choose a file to upload.', { file: 'No file received.' });
  }
  if (file.size === 0) {
    throw new HttpError(400, 'invalid', 'That file is empty.', { file: 'The file has no content.' });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new HttpError(400, 'invalid', 'That file is over the 25 MB limit.', {
      file: `${(file.size / 1024 / 1024).toFixed(1)} MB is over the 25 MB limit.`,
    });
  }
  if (!ALLOWED[file.type]) {
    throw new HttpError(400, 'invalid', 'That file type is not accepted.', {
      file: 'Accepted: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX.',
    });
  }

  await mkdir(ROOT, { recursive: true });

  /*
   * The stored name is generated, never taken from the upload: a filename
   * from outside is attacker-controlled and can carry path separators.
   */
  const storedName = `${randomUUID()}${ALLOWED[file.type] || extname(file.name) || ''}`;
  await writeFile(join(ROOT, storedName), Buffer.from(await file.arrayBuffer()));

  return {
    storedName,
    originalName: file.name.slice(0, 200),
    mimeType: file.type,
    size: file.size,
  };
}

/** Reads a stored file. The name must be one this module generated. */
export async function readStored(storedName: string): Promise<Buffer> {
  if (!/^[a-f0-9-]{36}\.[a-z]{3,4}$/i.test(storedName)) {
    throw new HttpError(400, 'bad_request', 'That is not a stored file.');
  }
  return readFile(join(ROOT, storedName));
}

export async function removeStored(storedName: string): Promise<void> {
  try {
    await unlink(join(ROOT, storedName));
  } catch {
    // Already gone is the state we wanted.
  }
}

