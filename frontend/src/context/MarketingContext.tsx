import { createContext, useContext, ReactNode } from 'react';
import { useApi } from '../utils/useApi';
import type { MarketingPublic } from '../types';

const empty: MarketingPublic = { slides: [], popup: null, flash: null, promotions: [] };
const Ctx = createContext<{ data: MarketingPublic; ready: boolean }>({ data: empty, ready: false });

/** Bannières, pop-up, vente flash et promotions actives, chargés une fois pour tout le site public. */
export function MarketingProvider({ children }: { children: ReactNode }) {
  const { data, loading } = useApi<MarketingPublic>('Marketing|public');
  return <Ctx.Provider value={{ data: data || empty, ready: !loading }}>{children}</Ctx.Provider>;
}

export const useMarketing = () => useContext(Ctx);
