import { Link } from 'react-router';

/** Props of a message page. */
interface MessagePageProps {
  /** The heading and the tab title. */
  title: string;
  linkLabel: string;
  linkHref: string;
}

/** A full-page message with one way out: a heading and a link, and the tab title to match. */
function MessagePage({ title, linkLabel, linkHref }: MessagePageProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <title>{title}</title>
      <h1 className="font-semibold text-page-title">{title}</h1>
      <Link to={linkHref} className="inline-flex min-h-11 items-center text-link underline">
        {linkLabel}
      </Link>
    </div>
  );
}

export { MessagePage };
