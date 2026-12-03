import { Baby, Dumbbell, Gem, Package, Shirt, ShoppingBag, Smartphone, Sofa, Sparkles, User } from 'lucide-react';

export const ICONS: Record<string, typeof Shirt> = {
  shirt: Shirt,
  user: User,
  baby: Baby,
  bag: ShoppingBag,
  gem: Gem,
  sparkles: Sparkles,
  sofa: Sofa,
  dumbbell: Dumbbell,
  smartphone: Smartphone,
};

export default function CategoryIcon({ name, size = 18 }: { name?: string; size?: number }) {
  const Icon = (name && ICONS[name]) || Package;
  return <Icon size={size} />;
}
