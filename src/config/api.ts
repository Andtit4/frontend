/**
 * Nettoie l'URL de base pour éviter les doublons
 * Corrige les URLs malformées comme "https://dashboard.dzidzoe.com/api.dzidzoe.com"
 * Et remplace dashboard.dzidzoe.com par api.dzidzoe.com
 */
function cleanBaseURL(url: string | undefined): string {
  if (!url) return 'http://localhost:5000';
  
  // Supprimer les espaces et les slashes en fin
  let cleaned = url.trim().replace(/\/+$/, '');
  
  // CORRECTION PRIORITAIRE: Si l'URL contient dashboard.dzidzoe.com, remplacer par api.dzidzoe.com
  if (cleaned.includes('dashboard.dzidzoe.com')) {
    console.warn(`URL dashboard détectée: ${cleaned}. Remplacement par api.dzidzoe.com`);
    cleaned = cleaned.replace(/dashboard\.dzidzoe\.com/g, 'api.dzidzoe.com');
  }
  
  // Détecter les URLs avec deux domaines (ex: dashboard.dzidzoe.com/api.dzidzoe.com)
  // Cas 1: Avec slash: https://dashboard.dzidzoe.com/api.dzidzoe.com
  if (/^https?:\/\/[^\/]+\/api\.[^\/]+/i.test(cleaned)) {
    const apiDomainMatch = cleaned.match(/\/api\.[^\/]+/i);
    if (apiDomainMatch) {
      const apiDomain = apiDomainMatch[0].substring(1); // Enlever le slash
      console.warn(`URL malformée détectée: ${cleaned}. Correction automatique vers https://${apiDomain}`);
      cleaned = `https://${apiDomain}`;
    }
  }
  // Cas 2: Sans slash: https://dashboard.dzidzoe.comapi.dzidzoe.com (domaine collé)
  else if (/^https?:\/\/[^\/]+\.(com|net|org|io|fr)api\.[^\/]+/i.test(cleaned)) {
    const apiDomainMatch = cleaned.match(/\.(com|net|org|io|fr)(api\.[^\/]+)/i);
    if (apiDomainMatch && apiDomainMatch[2]) {
      const apiDomain = apiDomainMatch[2];
      console.warn(`URL malformée détectée: ${cleaned}. Correction automatique vers https://${apiDomain}`);
      cleaned = `https://${apiDomain}`;
    }
  }
  
  return cleaned;
}

export const API_CONFIG = {
  baseURL: cleanBaseURL(import.meta.env.VITE_API_URL),
  version: import.meta.env.VITE_API_VERSION || 'v1',
  timeout: 30000,
  withCredentials: true, 
} as const;


export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  
  assistants: {
    list: '/assistants',
    create: '/assistants',
    get: (id: string) => `/assistants/${id}`,
    update: (id: string) => `/assistants/${id}`,
    delete: (id: string) => `/assistants/${id}`,
    embed: (id: string) => `/assistants/${id}/embed`,
  },
  
  health: '/health',
} as const;


export function buildApiUrl(endpoint: string): string {
  return `${API_CONFIG.baseURL}/api/${API_CONFIG.version}${endpoint}`;
}













