import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Banner } from '../types';
import { apiRequest } from '../api/client';
import { img } from '../utils/format';

/** Carrousel des bannières de l'accueil (gérées dans Admin → Marketing → Bannières). */
export default function HeroSlider({ slides }: { slides: Banner[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 6500);
    return () => clearTimeout(t);
  }, [i, n, paused]);

  const s = slides[i % n];
  const click = () => apiRequest('Marketing|click', { id: s.id }).catch(() => null);

  return (
    <section className={`slider theme-${s.theme || 'light'} ${paused ? 'paused' : ''}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carrousel">
      <AnimatePresence mode="wait">
        <motion.div key={s.id} className="slide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          {s.image && (
            <img className="slide-img" src={img(s.image, 1200)} alt="" />
          )}
          <div className="slide-text">
            {s.code && <span className="slide-code">Code <b>{s.code}</b></span>}
            <motion.h2 initial={{ x: -40, opacity: 0, clipPath: 'inset(0 100% 0 0)' }} animate={{ x: 0, opacity: 1, clipPath: 'inset(0 0% 0 0)' }} transition={{ delay: 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>{s.title}</motion.h2>
            {s.subtitle && <motion.p initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35, duration: 0.7 }}>{s.subtitle}</motion.p>}
            {s.cta && <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}><Link to={s.url || '/boutique'} className="btn btn-light btn-shine" onClick={click}>{s.cta} <ArrowRight size={14} /></Link></motion.div>}
          </div>
        </motion.div>
      </AnimatePresence>
      {n > 1 && (
        <div className="slider-nav">
          <div className="slider-dots">{slides.map((x, k) => <button key={x.id} className={k === i % n ? 'active' : ''} onClick={() => setI(k)} aria-label={`Bannière ${k + 1}`} />)}</div>
          <button onClick={() => setI((i - 1 + n) % n)} aria-label="Précédent"><ChevronLeft size={16} /></button>
          <button onClick={() => setI((i + 1) % n)} aria-label="Suivant"><ChevronRight size={16} /></button>
        </div>
      )}
    </section>
  );
}
