import { useMemo, useRef, useState } from 'react';
import { money, num } from '../../utils/format';

const at = (d: string) => new Date(d + 'T12:00:00');

interface Point { date: string; revenue: number; orders: number }

// Single-series area chart: one hue, recessive grid, crosshair + tooltip on hover.
export default function RevenueChart({ data, height = 240 }: { data: Point[]; height?: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 800, H = height, pl = 8, pr = 8, pt = 16, pb = 28;

  const { path, area, max, ticks, xs, ys } = useMemo(() => {
    const raw = Math.max(1, ...data.map((d) => d.revenue));
    const step = Math.pow(10, Math.floor(Math.log10(raw)));
    const max = Math.ceil(raw / step) * step;
    const xs = data.map((_, i) => pl + (i * (W - pl - pr)) / Math.max(1, data.length - 1));
    const ys = data.map((d) => pt + (1 - d.revenue / max) * (H - pt - pb));
    const path = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
    const area = `${path} L${xs[xs.length - 1]},${H - pb} L${xs[0]},${H - pb} Z`;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({ y: pt + (1 - t) * (H - pt - pb), v: max * t }));
    return { path, area, max, ticks, xs, ys };
  }, [data, H]);

  if (!data.length) return null;

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    xs.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(xs[best] - x)) best = i; });
    setHover(best);
  };

  const labelEvery = Math.ceil(data.length / 7);
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="achart">
      <div className="achart-axis">{ticks.slice().reverse().map((t) => <span key={t.v} style={{ top: `${(t.y / H) * 100}%` }}>{t.v >= 1000000 ? (t.v / 1000000).toLocaleString('fr-FR') + ' M' : num(t.v / 1000) + ' k'}</span>)}</div>
      <div className="achart-plot">
        <svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={`Chiffre d’affaires par jour, maximum ${money(max)}`}>
          <defs>
            <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e6bff" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1e6bff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => <line key={t.v} x1={0} x2={W} y1={t.y} y2={t.y} className="grid" />)}
          <path d={area} fill="url(#rev-fill)" />
          <path d={path} fill="none" stroke="#1e6bff" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          {hover !== null && (
            <>
              <line x1={xs[hover]} x2={xs[hover]} y1={pt} y2={H - pb} className="cross" vectorEffect="non-scaling-stroke" />
            </>
          )}
        </svg>
        {hover !== null && <span className="achart-dot" style={{ left: `${(xs[hover] / W) * 100}%`, top: `${(ys[hover] / H) * 100}%` }} />}
        {h && (
          <div className="achart-tip" style={{ left: `${(xs[hover!] / W) * 100}%` }}>
            <small>{at(h.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}</small>
            <b>{money(h.revenue)}</b>
            <span>{h.orders} commande{h.orders > 1 ? 's' : ''}</span>
          </div>
        )}
        <div className="achart-x">
          {data.map((d, i) => (i % labelEvery === 0 || i === data.length - 1 ? <span key={d.date} style={{ left: `${(xs[i] / W) * 100}%` }}>{at(d.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span> : null))}
        </div>
      </div>
    </div>
  );
}
