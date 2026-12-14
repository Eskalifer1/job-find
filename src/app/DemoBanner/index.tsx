import { COPY } from '@/shared/copy';
import { PageContainer } from '@/shared/ui/PageContainer';

/**
 * Full-width strip above the page that tells the User the data is a demo. A named landmark, so the
 * text is not outside every region; static, not an alert.
 */
function DemoBanner() {
  return (
    <aside aria-label={COPY.demo.bannerLabel} className="bg-accent-soft text-ink">
      <PageContainer variant="strip">
        <p className="text-sm">{COPY.demo.banner}</p>
      </PageContainer>
    </aside>
  );
}

export { DemoBanner };
