import { type Ref, useId } from 'react';

import type { City } from '@/api/cities/citySchema';
import { COPY } from '@/shared/copy';
import ChevronDownIcon from '@/shared/icons/chevron-down.svg?react';
import { cn } from '@/shared/lib/cn';

import { FIELD_CLASSES } from '../../../lib/fieldClasses';
import { hasCity } from '../../../lib/hasCity';
import { FieldFrame } from '../FieldFrame';

/** Props of the city select. */
interface CitySelectProps {
  /** The `<option>`s after "Усі міста"; empty while the cities load. */
  cities: City[];
  /** The selected city's id as text; `''` for all cities. */
  value: string;
  onChange: (value: string) => void;
  /** The `<select>`, so the form can put focus back on it. */
  selectRef: Ref<HTMLSelectElement>;
  className?: string | undefined;
}

/**
 * The native city `<select>` with the chevron drawn over it. A `value` the list does not hold
 * (yet, or because the cities failed to load) gets a placeholder option, so the select shows the
 * filter that is on and "Усі міста" is a real change. A choice applies at once.
 */
function CitySelect({ cities, value, onChange, selectRef, className }: CitySelectProps) {
  const id = useId();
  const hasOption = value === '' || hasCity(cities, Number(value));

  return (
    <FieldFrame
      controlId={id}
      label={COPY.filters.cityLabel}
      icon={<ChevronDownIcon className="size-6" />}
      iconSide="end"
      className={className}
    >
      <select
        ref={selectRef}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(FIELD_CLASSES.CONTROL, FIELD_CLASSES.ICON_END_PADDING)}
      >
        <option value="">{COPY.filters.allCities}</option>
        {hasOption ? null : <option value={value}>{COPY.filters.selectedCity}</option>}
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}

export { CitySelect };
