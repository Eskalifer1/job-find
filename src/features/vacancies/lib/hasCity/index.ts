import type { City } from '@/api/cities/citySchema';

function hasCity(cities: City[], cityId: number): boolean {
  return cities.some((city) => city.id === cityId);
}

export { hasCity };
