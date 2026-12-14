import type { City } from '@/api/cities/citySchema';

/**
 * Whether a city id is in the loaded list: the one answer the URL reader (to ignore an unknown
 * city) and the city select (to show a placeholder for one) both act on.
 */
function hasCity(cities: City[], cityId: number): boolean {
  return cities.some((city) => city.id === cityId);
}

export { hasCity };
