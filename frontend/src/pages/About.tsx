import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Reveal from '../components/Reveal';
import { img } from '../utils/format';
import { useApi } from '../utils/useApi';
import type { Category } from '../types';

const values = [
  { n: '01', t: 'Une sélection exigeante', d: 'Chaque article est choisi pour sa qualité, son style et son juste prix.' },
  { n: '02', t: 'Des créateurs locaux', d: 'Nous mettons en avant des ateliers et marques d’ici, aux côtés des grandes références.' },
  { n: '03', t: 'Un service humain', d: 'Conseil en boutique, au téléphone ou sur WhatsApp, avant et après l’achat.' },
  { n: '04', t: 'Livré vite', d: 'Comme le chariot de notre logo : votre commande part en 24 h.' },
];

export default function About() {
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  return (
    <div className="about">
      <section className="container section about-hero">
        <Reveal>
          <span className="kicker">À propos</span>
          <h1 className="display">Un magasin pour tout le monde, et pour tous les besoins</h1>
        </Reveal>
        <Reveal delay={0.1}><p>Digital Store est né d’une envie simple : réunir en un seul endroit tout ce dont on a besoin au quotidien — vêtements, maison, beauté, sport, électronique et bien plus, avec des prix justes et un service irréprochable.</p></Reveal>
      </section>
      <section className="container about-grid">
        {categories?.filter((c) => c.image).slice(0, 6).map((c, i) => (
          <Reveal key={c.id} delay={i * 0.05}><Link to={`/boutique?cat=${c.slug}`}><img src={img(c.image, 600)} alt="" loading="lazy" /><span>{c.name}</span></Link></Reveal>
        ))}
      </section>
      <section className="container section values">
        {values.map((v, i) => (
          <Reveal key={v.n} delay={i * 0.06} className="value"><span>{v.n}</span><h3>{v.t}</h3><p>{v.d}</p></Reveal>
        ))}
      </section>
      <section className="container section center">
        <Link to="/boutique" className="btn btn-dark">Découvrir la boutique <ArrowRight size={14} /></Link>
      </section>
    </div>
  );
}
