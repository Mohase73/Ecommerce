import { Clock, Gift, Heart, Phone, RotateCcw, ShieldCheck, Star, Tag, Truck, Wallet } from 'lucide-react';
import type { PerkIcon as Name } from '../siteContent';

const MAP = { truck: Truck, wallet: Wallet, rotate: RotateCcw, shield: ShieldCheck, clock: Clock, gift: Gift, phone: Phone, star: Star, heart: Heart, tag: Tag };

export default function PerkIcon({ name, size = 20 }: { name: Name; size?: number }) {
  const Icon = MAP[name] || Truck;
  return <Icon size={size} />;
}
