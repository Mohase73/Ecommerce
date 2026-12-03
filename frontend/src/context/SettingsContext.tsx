import { createContext, useContext, ReactNode } from 'react';
import { useApi } from '../utils/useApi';
import type { Settings } from '../types';

const fallback: Settings = {
  storename: 'Digital Store', tagline: '', announcement: '', whatsapp: '', phone: '', email: '', address: '', hours: '',
  freeshipping: 0, shippingfee: 0, herotitle: '', herosubtitle: '', heroimage: '', herocta: 'Découvrir',
};

const SettingsContext = createContext<{ settings: Settings; ready: boolean; reload: () => void }>({ settings: fallback, ready: false, reload: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data, loading, reload } = useApi<Settings>('Settings|public');
  return <SettingsContext.Provider value={{ settings: data || fallback, ready: !loading, reload }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
