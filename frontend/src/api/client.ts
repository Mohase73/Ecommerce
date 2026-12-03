import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'ds_admin_token';

export const apiClient = axios.create({ headers: { 'Content-Type': 'application/json' } });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && config.headers) config.headers['x-token'] = token;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      if (location.pathname.startsWith('/admin')) location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

/** Single entry point for Total.js API Routing: POST /api/ { schema, data } */
export async function apiRequest<T = any>(schema: string, data?: unknown): Promise<T> {
  const payload: Record<string, unknown> = { schema };
  if (data !== undefined) payload.data = data;
  const response = await apiClient.post('/api/', payload);
  const body = response.data;
  if (body && typeof body === 'object' && !Array.isArray(body) && 'success' in body) {
    if (!body.success) throw new Error(body.error || 'Erreur');
    return body.value as T;
  }
  return body as T;
}

export function extractErrorMessage(error: unknown): string {
  const data = (error as any)?.response?.data;
  if (Array.isArray(data)) return data[0]?.error || 'Une erreur est survenue';
  if (data?.error) return data.error;
  if ((error as any)?.response?.status === 401) return 'Session expirée, reconnectez-vous';
  if ((error as any)?.message) return (error as any).message;
  return 'Une erreur est survenue';
}

/** Multipart upload of images (admin only) → returns the stored URLs */
export async function uploadImages(files: File[] | FileList): Promise<string[]> {
  const form = new FormData();
  Array.from(files).forEach((f) => form.append('file', f));
  const res = await apiClient.post('/api/upload/', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  if (!res.data?.success) throw new Error('Upload impossible');
  return res.data.value as string[];
}
