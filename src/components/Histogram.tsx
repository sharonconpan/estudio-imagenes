import { Histogram as Data, peak } from '../lib/histogram';

/** Curvas de los canales rojo, verde y azul. */
export default function Histogram({ data }: { data: Data | null }) {
  const max = data ? peak(data) : 1;
  const area = (bins: number[]) =>
    `M0 100${bins.map((n, x) => `L${x} ${100 - Math.min(100, (n / max) * 100)}`).join('')}L255 100Z`;

  return (
    <svg className="histogram" viewBox="0 0 255 100" preserveAspectRatio="none" role="img" aria-label="Histograma">
      {data && (['r', 'g', 'b'] as const).map((c) => <path key={c} className={`channel-${c}`} d={area(data[c])} />)}
    </svg>
  );
}
