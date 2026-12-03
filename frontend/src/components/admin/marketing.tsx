import { ReactNode, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Image as ImageIcon, Megaphone, Percent, Tag, X } from 'lucide-react';
import { useApi } from '../../utils/useApi';

export interface Overview { coupons: number; couponuses: number; coupondiscount: number; promotions: number; banners: number; clicks: number; subscribers: number; customers: number }

/** Sub-navigation shared by the four marketing pages, with live counters. */
export function MarketingTabs() {
  const { data } = useApi<Overview>('Marketing|overview');
  const tabs = [
    { to: '/admin/marketing/codes', icon: Tag, label: 'Codes promo', n: data?.coupons, hint: 'actifs' },
    { to: '/admin/marketing/promotions', icon: Percent, label: 'Promotions', n: data?.promotions, hint: 'en cours' },
    { to: '/admin/marketing/bannieres', icon: ImageIcon, label: 'Bannières & pop-up', n: data?.banners, hint: 'en ligne' },
    { to: '/admin/marketing/campagnes', icon: Megaphone, label: 'Campagnes', n: data ? data.customers + data.subscribers : undefined, hint: 'contacts' },
  ];
  return (
    <div className="amk-tabs">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} className="amk-tab">
          <span className="amk-ico"><t.icon size={16} /></span>
          <span><b>{t.label}</b><small>{t.n ?? '–'} {t.hint}</small></span>
        </NavLink>
      ))}
    </div>
  );
}

export function Modal({ title, onClose, children, wide = false, footer }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="amodal-bg" onMouseDown={onClose}>
      <div className={`amodal ${wide ? 'wide' : ''}`} onMouseDown={(e) => e.stopPropagation()} role="dialog">
        <div className="amodal-head"><h3>{title}</h3><button className="aicon-btn" onClick={onClose} aria-label="Fermer"><X size={16} /></button></div>
        <div className="amodal-body">{children}</div>
        {footer && <div className="amodal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/** ISO (UTC) -> value for <input type="datetime-local"> in the admin's local time */
export function toLocalInput(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string) {
  return value ? new Date(value).toISOString() : '';
}

export function shortDate(iso?: string | null) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export type Period = 'live' | 'scheduled' | 'ended' | 'off';

export function period(item: { isactive?: boolean; dtstart?: string | null; dtend?: string | null }): Period {
  const now = Date.now();
  if (!item.isactive) return 'off';
  if (item.dtend && new Date(item.dtend).getTime() <= now) return 'ended';
  if (item.dtstart && new Date(item.dtstart).getTime() > now) return 'scheduled';
  return 'live';
}

export const PERIOD: Record<Period, { label: string; tone: string }> = {
  live: { label: 'En ligne', tone: 'green' },
  scheduled: { label: 'Programmé', tone: 'violet' },
  ended: { label: 'Terminé', tone: 'gray' },
  off: { label: 'Désactivé', tone: 'gray' },
};

export function PeriodBadge({ item }: { item: { isactive?: boolean; dtstart?: string | null; dtend?: string | null } }) {
  const p = PERIOD[period(item)];
  return <span className={`apill tone-${p.tone}`}><i />{p.label}</span>;
}
