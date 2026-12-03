import { createContext, useContext, useMemo, ReactNode } from 'react';
import { useApi } from '../utils/useApi';
import type { Settings } from '../types';
import { SITE_DEFAULTS, SiteContent, mergeSite } from '../siteContent';

const fallback: Settings = {
  storename: 'Digital Store', tagline: '', announcement: '', whatsapp: '', phone: '', email: '', address: '', hours: '',
  freeshipping: 0, shippingfee: 0, herotitle: '', herosubtitle: '', heroimage: '', herocta: 'Découvrir',
};

/** Ajoute les sections de l'accueil manquantes (nouvelles sections) à l'ordre enregistré. */
export function normalizeSite(raw: unknown): SiteContent {
  const site = mergeSite(SITE_DEFAULTS, raw);
  const ids = new Set(site.home.sections.map((x) => x.id));
  site.home.sections = [...site.home.sections.filter((x) => SITE_DEFAULTS.home.sections.some((d) => d.id === x.id)), ...SITE_DEFAULTS.home.sections.filter((d) => !ids.has(d.id))];
  return site;
}

interface Value { settings: Settings; site: SiteContent; ready: boolean; reload: () => void }
const SettingsContext = createContext<Value>({ settings: fallback, site: SITE_DEFAULTS, ready: false, reload: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, loading, reload } = useApi<Settings>('Settings|public');
  const site = useMemo(() => normalizeSite(data?.site), [data]);
  return <SettingsContext.Provider value={{ settings: data || fallback, site, ready: !loading, reload }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
