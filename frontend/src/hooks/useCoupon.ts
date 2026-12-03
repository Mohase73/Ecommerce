import { useEffect, useState } from 'react';
import { apiRequest, extractErrorMessage } from '../api/client';
import { useCart } from '../context/CartContext';
import type { CouponResult } from '../types';

/** Re-validates the saved promo code whenever the cart subtotal changes. */
export function useCoupon(subtotal: number) {
  const { coupon, setCoupon } = useCart();
  const [result, setResult] = useState<CouponResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const check = async (code: string) => {
    if (!code) { setResult(null); setError(''); return null; }
    setBusy(true);
    try {
      const res = await apiRequest<CouponResult>('Coupons|check', { code, subtotal });
      setResult(res);
      setError('');
      return res;
    } catch (err) {
      setResult(null);
      setError(extractErrorMessage(err));
      return null;
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { if (subtotal) check(coupon); }, [coupon, subtotal]); // eslint-disable-line react-hooks/exhaustive-deps

  const apply = async (code: string) => {
    const res = await check(code.trim().toUpperCase());
    if (res) setCoupon(res.code);
    return !!res;
  };

  const removeCoupon = () => { setCoupon(''); setResult(null); setError(''); };

  return { code: coupon, result, error, busy, apply, remove: removeCoupon, discount: result?.discount || 0, freeshipping: !!result?.freeshipping };
}
