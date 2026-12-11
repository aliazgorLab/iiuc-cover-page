import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../../config/apiConfig';

export function useAdminData(path) {
  const [result, setResult] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please sign in again.');
      const endpoint = path === 'analytics' && import.meta.env.PROD
        ? '/api/admin-analytics'
        : `${API_BASE_URL}/admin/${path}`;
      const response = await fetch(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (response.status === 401) throw new Error('Your session expired. Please sign in again.');
      if (response.status === 403) throw new Error('Your account lacks permission to view this data.');
      if (response.status === 429) throw new Error('Too many requests. Please try again later.');
      if (!response.ok) throw new Error('The server could not load this data.');
      const { data } = await response.json();
      if (data == null) throw new Error('The server returned an incomplete response.');
      if (!controller.signal.aborted) setResult({ data, loading: false });
    }
    load().catch(error => {
      if (!controller.signal.aborted) setResult({ error: error.message, loading: false });
    });
    return () => controller.abort();
  }, [path, attempt]);
  function retry() {
    setResult({ loading: true });
    setAttempt(value => value + 1);
  }
  return { ...result, retry };
}
