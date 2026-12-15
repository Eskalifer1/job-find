import { apiSend } from '@/api/client/apiSend';

function removeFavorite(id: number): Promise<void> {
  return apiSend(`/favorites/${id}`, { method: 'DELETE' });
}

export { removeFavorite };
