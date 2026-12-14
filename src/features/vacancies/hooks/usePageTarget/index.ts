import { useSearchParams } from 'react-router';

import { toPageSearch } from '../../lib/vacancyUrl';

/** Where a link to another page of the current list points; the path stays the current one. */
interface PageTarget {
  /** The query string with its `?`, empty when nothing is left in it. */
  search: string;
}

/** Returns the target of a page number: the URL's query string with only `page` changed. */
function usePageTarget(): (page: number) => PageTarget {
  const [searchParams] = useSearchParams();

  return (page) => ({ search: toPageSearch(searchParams, page) });
}

export { usePageTarget };
