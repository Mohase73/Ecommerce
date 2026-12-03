import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUp, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import NewsletterForm from './NewsletterForm';

export default function Footer() {
  const { settings, site } = useSettings();
  const f = site.footer;
  const tel = settings.phone.replace(/\s/g, '');
  const cards = [
    settings.address && { icon: <MapPin size={18} />, label: 'Adresse', value: settings.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}` },
    settings.phone && { icon: <Phone size={18} />, label: 'Téléphone', value: settings.phone, href: `tel:${tel}` },
    settings.whatsapp && { icon: <MessageCircle size={18} />, label: 'WhatsApp', value: 'Écrire', href: `https://wa.me/${settings.whatsapp}` },
    settings.email && { icon: <Mail size={18} />, label: 'E-mail', value: settings.email, href: `mailto:${settings.email}` },
    settings.hours && { icon: <Clock size={18} />, label: 'Horaires', value: settings.hours, href: '' },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string; href: string }[];

  return (
    <footer className="ft">
      {/* 1. Inscription aux offres */}
      <div className="container">
        <motion.div className="ft-news" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div className="ft-news-text"><b>{f.newsletter}</b></div>
          <NewsletterForm />
        </motion.div>
      </div>

      <div className="ft-main">
        <div className="container ft-row">
          <div className="ft-id">
            <Link to="/" className="logo">
              {site.brand.logo && <img src={site.brand.logo} alt="" />}
              <span>{site.brand.name1} <em>{site.brand.name2}</em></span>
            </Link>
            <h4>{f.col3}</h4>
          </div>
          <div className="ft-cards">
            {cards.map((c) => {
              const inner = <><i>{c.icon}</i><span><small>{c.label}</small><b>{c.value}</b></span></>;
              return c.href
                ? <a key={c.label} href={c.href} className="ft-card" {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{inner}</a>
                : <div key={c.label} className="ft-card">{inner}</div>;
            })}
          </div>
        </div>

        {/* 5. Barre du bas */}
        <div className="container ft-bottom">
          <span>© {new Date().getFullYear()} {settings.storename || f.company.name}</span>
          <div className="ft-end">
            {f.admin && <Link to="/admin">Espace admin</Link>}
            <button className="ft-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Haut de page"><ArrowUp size={15} /></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
