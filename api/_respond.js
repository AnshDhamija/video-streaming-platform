import { catalog, publicMedia } from './_catalog.js';

export function respondWithCatalog(request, response, type) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  const url = new URL(request.url, 'http://localhost');
  const search = String(request.query?.q ?? url.searchParams.get('q') ?? '').trim().toLowerCase();
  const genre = String(request.query?.genre ?? url.searchParams.get('genre') ?? '').trim().toLowerCase();

  const results = catalog
    .filter((item) => item.type === type)
    .filter((item) => !search || item.title.toLowerCase().includes(search))
    .filter((item) => !genre || (item.genres || []).some((value) => value.toLowerCase().includes(genre)))
    .map(publicMedia);

  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return response.status(200).json({ type, count: results.length, results });
}
