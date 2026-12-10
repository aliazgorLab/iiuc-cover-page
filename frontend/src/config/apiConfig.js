export function getApiBaseUrl(url) {
  const cleanUrl = (url?.trim() || 'https://iiuc-cover-page.onrender.com').replace(/\/+$/, '');
  return cleanUrl.endsWith('/api/v1') ? cleanUrl : `${cleanUrl}/api/v1`;
}

const localApi = import.meta.env?.MODE === 'production' ? undefined : 'http://localhost:5000';
export const API_BASE_URL = getApiBaseUrl(import.meta.env?.VITE_API_URL || localApi);

