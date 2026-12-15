import { useSearchParams } from 'react-router';

import { toPageSearch } from '../../lib/vacancyUrl';

interface PageTarget {
  search: string;
}

function usePageTarget(): (page: number) => PageTarget {
  const [searchParams] = useSearchParams();

  return (page) => ({ search: toPageSearch(searchParams, page) });
}

export { usePageTarget };
