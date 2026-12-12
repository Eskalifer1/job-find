import { apiSend } from '@/api/client/apiSend';

/** `POST /favorites/:id`. Idempotent, answers `204`; the body is not parsed. */
function addFavorite(id: number): Promise<void> {
  return apiSend(`/favorites/${id}`, { method: 'POST' });
}

export { addFavorite };
