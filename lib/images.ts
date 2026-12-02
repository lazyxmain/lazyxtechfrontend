import fs from 'node:fs';
import path from 'node:path';

/** Path of a site illustration (public/images/art/<name>.svg), or null if it does not exist. */
export function genImage(name: string): string | null {
  const file = path.join(process.cwd(), 'public', 'images', 'art', `${name}.svg`);
  return fs.existsSync(file) ? `/images/art/${name}.svg` : null;
}
