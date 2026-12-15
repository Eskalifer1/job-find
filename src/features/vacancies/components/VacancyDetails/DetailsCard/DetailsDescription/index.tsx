import { COPY } from '@/shared/copy';

import { keyByOccurrence } from '../../../../lib/keyByOccurrence';

interface DetailsDescriptionProps {
  paragraphs: string[];
}

function DetailsDescription({ paragraphs }: DetailsDescriptionProps) {
  return (
    <section className="flex flex-col gap-3 md:max-w-190">
      <h2 className="font-semibold text-details-heading text-ink">
        {COPY.details.descriptionHeading}
      </h2>
      {keyByOccurrence(paragraphs).map(({ key, text }) => (
        <p key={key} className="wrap-break-word text-details-body text-ink">
          {text}
        </p>
      ))}
    </section>
  );
}

export { DetailsDescription };
