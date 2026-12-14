import { respondWithCatalog } from './_respond.js';

export default function handler(request, response) {
  return respondWithCatalog(request, response, 'series');
}
