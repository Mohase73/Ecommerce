import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { money } from '../utils/format';
import type { useCoupon } from '../hooks/useCoupon';

export default function CouponField({ coupon }: { coupon: ReturnType<typeof useCoupon> }) {
  const [value, setValue] = useState('');
  if (coupon.result)
    return (
      <div className="coupon-applied">
        <Tag size={14} />
        <span><b>{coupon.result.code}</b> {coupon.result.freeshipping ? '· livraison offerte' : `· −${money(coupon.result.discount)}`}</span>
        <button type="button" onClick={coupon.remove} aria-label="Retirer le code"><X size={14} /></button>
      </div>
    );
  return (
    <div className="coupon">
      <div className="coupon-row">
        <input value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} placeholder="Code promo" aria-label="Code promo" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); coupon.apply(value); } }} />
        <button type="button" className="btn btn-ghost" disabled={!value.trim() || coupon.busy} onClick={() => coupon.apply(value)}>Appliquer</button>
      </div>
      {coupon.error && <small className="err">{coupon.error}</small>}
    </div>
  );
}
