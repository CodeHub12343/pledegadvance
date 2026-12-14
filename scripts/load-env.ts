/**
 * Minimal .env.local reader for scripts run outside Next.js.
 *
 * Next loads these itself; `tsx` does not, and adding dotenv for four lines of
 * parsing is not worth a dependency. Values already in the environment win, so
 * CI can override without editing a file.
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/*
 * Next's own precedence, so a script reads the same database the running app
 * does: `.env.production.local` wins under NODE_ENV=production. Without this,
 * `NODE_ENV=production npm run admin:create` would quietly create the
 * administrator in the development database.
 */
const files = process.env.NODE_ENV
  ? [`.env.${process.env.NODE_ENV}.local`, '.env.local', `.env.${process.env.NODE_ENV}`, '.env']
  : ['.env.local', '.env'];

for (const file of files) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) continue;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (!match || line.trim().startsWith('#')) continue;
    const key = match[1];
    if (process.env[key] !== undefined) continue;
    let value = (match[2] ?? '').trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}
