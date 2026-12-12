import { apiSend } from '@/api/client/apiSend';

/** `DELETE /favorites/:id`. Idempotent, answers `204`; the body is not parsed. */
function removeFavorite(id: number): Promise<void> {
  return apiSend(`/favorites/${id}`, { method: 'DELETE' });
}

export { removeFavorite };
