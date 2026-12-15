import { COPY } from '@/shared/copy';
import { PageContainer } from '@/shared/ui/PageContainer';

/** A named landmark, so the text sits inside a region; static, not an alert. */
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
