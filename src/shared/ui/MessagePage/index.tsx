import type { Ref } from 'react';

import { Link } from 'react-router';

interface MessagePageProps {
  title: string;
  linkLabel: string;
  linkHref: string;
  headingRef?: Ref<HTMLHeadingElement>;
}

function MessagePage({ title, linkLabel, linkHref, headingRef }: MessagePageProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <title>{title}</title>
      <h1
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="font-semibold text-page-title"
      >
        {title}
      </h1>
      <Link to={linkHref} className="inline-flex min-h-11 items-center text-link underline">
        {linkLabel}
      </Link>
    </div>
  );
}

export { MessagePage };
