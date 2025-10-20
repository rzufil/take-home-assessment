const API_BASE = process.env.REACT_APP_API_BASE_URL || '';

export async function apiFetch(path, options) {
  const url = path.startsWith('http') || path.startsWith('//') ? path : `${API_BASE}${path}`;
  return fetch(url, options);
}