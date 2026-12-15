import type { Vacancy } from '@/api/vacancies/vacancySchema';

import { formatLocationLine } from '../../../lib/formatLocationLine';
import { formatSalaryLine } from '../../../lib/formatSalaryLine';
import { LocationLine } from './LocationLine';
import { SalaryLine } from './SalaryLine';

interface CardMetaProps {
  city: Vacancy['city'];
  remote: Vacancy['remote'];
  salary: Vacancy['salary'];
  isClosed: Vacancy['isClosed'];
}

function CardMeta({ city, remote, salary, isClosed }: CardMetaProps) {
  const locationLine = formatLocationLine(city, remote);
  const salaryLine = formatSalaryLine(salary);

  if (!locationLine && !salaryLine) {
    return null;
  }

  return (
    <div className="contents md:col-start-2 md:row-start-3 md:mt-2 md:flex md:flex-wrap md:items-center md:gap-x-5 md:gap-y-1">
      {locationLine ? <LocationLine text={locationLine} /> : null}
      {salaryLine ? <SalaryLine text={salaryLine} isClosed={isClosed} /> : null}
    </div>
  );
}

export { CardMeta };
