import type { SpreadData } from '../types/booklet';
import { HeroCoverSpread } from './spreads/HeroCoverSpread';
import { EditorialGallerySpread } from './spreads/EditorialGallerySpread';
import { InteractiveMediaSpread } from './spreads/InteractiveMediaSpread';
import { ContactCtaSpread } from './spreads/ContactCtaSpread';

interface SpreadRendererProps {
  spread: SpreadData;
  bookletId: string;
  onExplore?: () => void;
}

export function SpreadRenderer({
  spread,
  bookletId,
  onExplore,
}: SpreadRendererProps) {
  switch (spread.type) {
    case 'hero_cover':
      return <HeroCoverSpread data={spread} onExplore={onExplore} />;
    case 'editorial_gallery':
      return <EditorialGallerySpread data={spread} />;
    case 'interactive_media':
      return <InteractiveMediaSpread data={spread} />;
    case 'contact_cta':
      return <ContactCtaSpread data={spread} bookletId={bookletId} />;
  }
}
