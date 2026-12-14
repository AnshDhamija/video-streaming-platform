import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const catalogFile = fileURLToPath(new URL('../public/site/scripts/data.js', import.meta.url));
const source = readFileSync(catalogFile, 'utf8');
const sandbox = { module: { exports: {} } };

vm.runInNewContext(source, sandbox, { timeout: 1000, filename: 'catalog-data.js' });
export const catalog = sandbox.module.exports.ECLIPSA_CATALOG;

const assetFolders = {
  pictures: 'images',
  'movies pictures': 'movies',
  'series pictures': 'series',
  'anime pictures': 'anime',
};

export function assetUrl(value) {
  if (!value || value.startsWith('/site/assets/') || /^https?:\/\//i.test(value)) return value;
  const match = value.trim().match(/^(pictures|movies pictures|series pictures|anime pictures)\/(.+)$/i);
  if (!match) return value;
  const folder = assetFolders[match[1].toLowerCase()];
  const encodedPath = match[2].split('/').map((part) => encodeURIComponent(part)).join('/');
  return `/site/assets/${folder}/${encodedPath}`;
}

export function publicMedia(item) {
  return {
    id: item.id,
    title: item.title,
    type: item.type,
    year: item.year,
    rating: item.rating,
    genres: item.genres || [],
    poster: assetUrl(item.poster),
    backdrop: assetUrl(item.backdrop),
    description: item.desc,
  };
}
