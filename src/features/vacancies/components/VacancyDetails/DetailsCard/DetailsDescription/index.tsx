import { COPY } from '@/shared/copy';

import { keyByOccurrence } from '../../../../lib/keyByOccurrence';

/** Props of the description section. */
interface DetailsDescriptionProps {
  /** The description's paragraphs, plain text, in order. */
  paragraphs: string[];
}

/** The "Опис вакансії" section: one `<p>` per paragraph, each rendered as text, never as HTML. */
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
