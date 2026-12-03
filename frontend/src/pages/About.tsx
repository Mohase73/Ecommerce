import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from '../components/Reveal';
import { img } from '../utils/format';
import { useApi } from '../utils/useApi';
import type { Category } from '../types';
import { useSettings } from '../context/SettingsContext';


export default function About() {
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const A = useSettings().site.about;
  return (
    <div className="about">
      <section className="container section about-hero">
        <Reveal>
          <span className="kicker">{A.kicker}</span>
          <h1 className="display">{A.title}</h1>
        </Reveal>
        <Reveal delay={0.1}><p>{A.intro}</p></Reveal>
      </section>
      <section className="container about-grid">
        {categories?.filter((c) => c.image).slice(0, 6).map((c, i) => (
          <Reveal key={c.id} delay={i * 0.05}><Link to={`/boutique?cat=${c.slug}`}><img src={img(c.image, 600)} alt="" loading="lazy" /><span>{c.name}</span></Link></Reveal>
        ))}
      </section>
      <section className="container section values">
        {A.values.map((v, i) => (
          <Reveal key={i} delay={i * 0.06} className="value"><span>{String(i + 1).padStart(2, '0')}</span><h3>{v.title}</h3><p>{v.text}</p></Reveal>
        ))}
      </section>
      <section className="container section center">
        <Link to="/boutique" className="btn btn-dark">{A.cta} <ArrowRight size={14} /></Link>
      </section>
    </div>
  );
}
