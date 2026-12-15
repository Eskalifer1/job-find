import { apiSend } from '@/api/client/apiSend';

function addFavorite(id: number): Promise<void> {
  return apiSend(`/favorites/${id}`, { method: 'POST' });
}

export { addFavorite };
