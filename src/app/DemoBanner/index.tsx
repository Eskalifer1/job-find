import { COPY } from '@/shared/copy';

/** Full-width strip above the page that tells the User the data is a demo. Static, not an alert. */
function DemoBanner() {
  return (
    <div className="bg-accent-soft text-ink">
      <p className="mx-auto max-w-page px-4 py-2 text-sm md:px-10">{COPY.demo.banner}</p>
    </div>
  );
}

export { DemoBanner };
