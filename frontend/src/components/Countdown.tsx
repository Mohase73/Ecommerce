import { useEffect, useState } from 'react';

function parts(end: string) {
  const ms = Math.max(0, new Date(end).getTime() - Date.now());
  const s = Math.floor(ms / 1000);
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, over: ms <= 0 };
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function Countdown({ end, compact = false }: { end: string; compact?: boolean }) {
  const [t, setT] = useState(() => parts(end));
  useEffect(() => {
    const id = setInterval(() => setT(parts(end)), 1000);
    return () => clearInterval(id);
  }, [end]);
  if (t.over) return <span className="countdown over">Terminé</span>;
  if (compact) return <span className="countdown compact">{t.d > 0 && `${t.d} j `}{pad(t.h)}:{pad(t.m)}:{pad(t.s)}</span>;
  return (
    <span className="countdown" aria-label="Temps restant">
      {t.d > 0 && <span><b key={`d${t.d}`}>{t.d}</b><small>j</small></span>}
      <span><b key={`h${t.h}`}>{pad(t.h)}</b><small>h</small></span>
      <span><b key={`m${t.m}`}>{pad(t.m)}</b><small>min</small></span>
      <span><b key={`s${t.s}`}>{pad(t.s)}</b><small>s</small></span>
    </span>
  );
}
