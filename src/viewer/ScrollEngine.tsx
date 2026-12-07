import type { SpreadData } from '../types/booklet';
import { SpreadRenderer } from './SpreadRenderer';

interface ScrollEngineProps {
  bookletId: string;
  spreads: SpreadData[];
}

export function ScrollEngine({ bookletId, spreads }: ScrollEngineProps) {
  const scrollToSecond = () => {
    const second = document.getElementById('spread-idx-1');
    second?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-8 sm:space-y-12">
      {spreads.map((spread, idx) => (
        <div key={spread.id} id={`spread-idx-${idx}`}>
          <SpreadRenderer
            spread={spread}
            bookletId={bookletId}
            onExplore={idx === 0 ? scrollToSecond : undefined}
          />
        </div>
      ))}
    </div>
  );
}
