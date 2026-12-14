import MapPinIcon from '@/shared/icons/map-pin.svg?react';

/** Props of the location row. */
interface LocationLineProps {
  /** The place of work as one line, such as "Київ · Віддалено". */
  text: string;
}

/** The card's place-of-work row: a map pin and the line. */
function LocationLine({ text }: LocationLineProps) {
  return (
    <p className="col-span-full row-start-4 mt-3 flex min-w-0 items-center gap-1 text-card-body text-ink md:mt-0">
      <MapPinIcon className="size-4 shrink-0" />
      <span className="min-w-0 break-words">{text}</span>
    </p>
  );
}

export { LocationLine };
