import { auth } from '../firebase/config';
import { RuleFormData, IgPost, Lead } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:1616';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const user = auth.currentUser;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': '1',
    ...(options.headers as Record<string, string>),
  };

  if (user) {
    const token = await user.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errData.error || errData.message || `Request failed with status ${res.status}`);
  }

  return res.json();
}

export const api = {
  getMe: () => request<{ tenant: any; instagramAccount: any }>('/api/me'),
  disconnectInstagram: () => request<{ success: boolean }>('/api/instagram/disconnect', { method: 'POST' }),
  connectInstagramWithToken: (accessToken: string, igUserId?: string) =>
    request<{ success: boolean; message: string; account: any }>('/api/instagram/connect-token', {
      method: 'POST',
      body: JSON.stringify({ accessToken, igUserId }),
    }),
  getPosts: (limit: number = 24, after?: string) =>
    request<{ posts: IgPost[]; paging?: any }>(`/api/posts?limit=${limit}${after ? `&after=${after}` : ''}`),
  getRules: () => request<{ rules: RuleFormData[] }>('/api/rules'),
  createRule: (rule: Partial<RuleFormData>) =>
    request<RuleFormData>('/api/rules', {
      method: 'POST',
      body: JSON.stringify(rule),
    }),
  updateRule: (id: string, updates: Partial<RuleFormData>) =>
    request<RuleFormData>(`/api/rules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
  deleteRule: (id: string) =>
    request<{ success: boolean }>(`/api/rules/${id}`, {
      method: 'DELETE',
    }),
  getLeads: (ruleId?: string, stage?: string) => {
    const query = new URLSearchParams();
    if (ruleId) query.set('ruleId', ruleId);
    if (stage) query.set('stage', stage);
    return request<{ leads: Lead[] }>(`/api/leads?${query.toString()}`);
  },
  getLeadsCsvUrl: (ruleId?: string, stage?: string) => {
    const query = new URLSearchParams({ format: 'csv' });
    if (ruleId) query.set('ruleId', ruleId);
    if (stage) query.set('stage', stage);
    return `${API_BASE}/api/leads?${query.toString()}`;
  },
  sendLeadPdf: (leadId: string) =>
    request<{ success: boolean; message: string }>(`/api/leads/${leadId}/send-pdf`, {
      method: 'POST',
    }),
  getAdminData: () => request<{ tenants: any[]; errorLogs: any[] }>('/api/admin/tenants'),
  getInstagramLoginUrl: (tenantId: string) => `${API_BASE}/auth/instagram/login?tenantId=${tenantId}`,
};
