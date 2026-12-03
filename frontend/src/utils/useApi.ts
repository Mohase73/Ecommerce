import { useCallback, useEffect, useState } from 'react';
import { apiRequest, extractErrorMessage } from '../api/client';

export function useApi<T>(schema: string | null, data?: unknown) {
  const [result, setResult] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(data);

  const load = useCallback(async () => {
    if (!schema) return;
    setLoading(true);
    setError(null);
    try {
      setResult(await apiRequest<T>(schema, data));
    } catch (e) {
      setError(extractErrorMessage(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema, key]);

  useEffect(() => { load(); }, [load]);

  return { data: result, loading, error, reload: load, setData: setResult };
}
