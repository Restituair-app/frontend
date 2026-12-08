import { PLAN_RULES_2027 } from '@/utils/subscriptionPlan';
import { appParams } from '@/lib/app-params';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://api.restitua.com/api/v1'
).replace(/\/$/, '');
const ACCESS_TOKEN_KEY = 'base44_access_token';
const REFRESH_TOKEN_KEY = 'base44_refresh_token';
const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
const UPLOAD_SIZE_ERROR_MESSAGE = 'O arquivo selecionado tem mais de 10 MB. Escolha uma imagem ou PDF menor para continuar.';
const NOTA_FISCAL_PAYLOAD_KEYS = [
  'estabelecimento',
  'cnpj',
  'valor_total',
  'data_emissao',
  'categoria',
  'imagem_url',
  'numero_nota',
  'itens',
  'observacoes',
  'memoria_url',
  'garantia_meses',
];

let accessToken = appParams.token || localStorage.getItem(ACCESS_TOKEN_KEY) || null;
let refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY) || null;

const safeParse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
};

const setTokens = (tokens = {}) => {
  accessToken = tokens.accessToken || null;
  refreshToken = tokens.refreshToken || null;

  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

const clearTokens = () => {
  setTokens({ accessToken: null, refreshToken: null });
};

const normalizeNotaFiscalPayload = (payload = {}) => {
  if (!payload || typeof payload !== 'object') {
    return {};
  }

  const normalized = {};

  NOTA_FISCAL_PAYLOAD_KEYS.forEach((key) => {
    const value = payload[key];

    if (value === undefined) {
      return;
    }

    if (key === 'valor_total' && typeof value === 'number' && !Number.isFinite(value)) {
      return;
    }

    normalized[key] = value;
  });

  return normalized;
};

const extractErrorMessage = (data, status) => {
  if (!data || typeof data !== 'object') {
    return `Request failed with status ${status}`;
  }

  const rawMessage = data.message;

  if (typeof rawMessage === 'string' && rawMessage.trim()) {
    return rawMessage;
  }

  if (rawMessage && typeof rawMessage === 'object') {
    if (typeof rawMessage.message === 'string' && rawMessage.message.trim()) {
      return rawMessage.message;
    }

    if (Array.isArray(rawMessage.message) && rawMessage.message.length > 0) {
      return String(rawMessage.message[0]);
    }

    if (typeof rawMessage.error === 'string' && rawMessage.error.trim()) {
      return rawMessage.error;
    }
  }

  return `Request failed with status ${status}`;
};

const toAuthError = (status, data) => {
  const message = extractErrorMessage(data, status);
  const error = new Error(message);
  error.status = status;
  error.data = data;
  return error;
};

const resolveApiBaseUrl = () => {
  if (API_BASE_URL.startsWith('http://') || API_BASE_URL.startsWith('https://')) {
    return API_BASE_URL;
  }

  const normalizedPath = API_BASE_URL.startsWith('/') ? API_BASE_URL : `/${API_BASE_URL}`;
  return `${window.location.origin}${normalizedPath}`;
};

const tryRefreshToken = async () => {
  if (!refreshToken) {
    return false;
  }

  const response = await fetch(`${resolveApiBaseUrl()}/auth/refresh`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${refreshToken}`,
    },
  });

  const data = await safeParse(response);

  if (!response.ok) {
    clearTokens();
    return false;
  }

  if (data?.tokens) {
    setTokens(data.tokens);
  }

  return Boolean(data?.tokens?.accessToken);
};

const request = async (path, options = {}) => {
  const {
    method = 'GET',
    body,
    query,
    auth = true,
    retryOnAuthFailure = true,
    headers = {},
  } = options;

  const url = new URL(`${resolveApiBaseUrl()}${path}`);

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return;
      }
      url.searchParams.set(key, String(value));
    });
  }

  const requestHeaders = { ...headers };
  const isFormData = body instanceof FormData;

  if (!isFormData) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (auth && accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(url.toString(), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const data = await safeParse(response);

  if (!response.ok) {
    if (auth && response.status === 401 && retryOnAuthFailure) {
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        return request(path, { ...options, retryOnAuthFailure: false });
      }
    }
    throw toAuthError(response.status, data);
  }

  return data;
};

const normalizeRedirectPath = (redirectTo) => {
  if (!redirectTo) {
    return null;
  }

  if (redirectTo.startsWith('http://') || redirectTo.startsWith('https://')) {
    return redirectTo;
  }

  return redirectTo.startsWith('/') ? redirectTo : `/${redirectTo}`;
};

const auth = {
  async me() {
    return request('/auth/me');
  },

  async updateMe(payload) {
    return request('/users/me', {
      method: 'PATCH',
      body: payload,
    });
  },

  async login(payload) {
    const response = await request('/auth/login', {
      method: 'POST',
      body: payload,
      auth: false,
    });

    if (response?.tokens) {
      setTokens(response.tokens);
    }

    return response;
  },

  async register(payload) {
    const response = await request('/auth/register', {
      method: 'POST',
      body: payload,
      auth: false,
    });

    if (response?.tokens) {
      setTokens(response.tokens);
    }

    return response;
  },

  async logout(redirectTo) {
    try {
      if (accessToken) {
        await request('/auth/logout', { method: 'POST' });
      }
    } catch (_error) {
      // no-op
    } finally {
      clearTokens();
    }

    const target = normalizeRedirectPath(redirectTo);
    if (target) {
      window.location.href = target;
    }
  },

  redirectToLogin(fromUrl) {
    const from = fromUrl || window.location.href;
    window.location.href = `/Login?from=${encodeURIComponent(from)}`;
  },

  async deleteMePermanent() {
    return request('/users/me/permanent', { method: 'DELETE' });
  },

  async requestPasswordRecovery(email) {
    return request('/auth/recovery/request', {
      method: 'POST',
      body: { email },
      auth: false,
    });
  },

  async resetPassword({ token, password }) {
    return request('/auth/recovery/reset', {
      method: 'POST',
      body: { token, password },
      auth: false,
    });
  },
};

const entities = {
  NotaFiscal: {
    async filter(filter = {}, sort) {
      return request(PLAN_RULES_2027 ? '/notas-fiscais/v2' : '/notas-fiscais', {
        query: {
          ...filter,
          sort,
        },
      });
    },

    async create(payload) {
      return request('/notas-fiscais', {
        method: 'POST',
        body: normalizeNotaFiscalPayload(payload),
      });
    },

    async update(id, payload) {
      return request(`/notas-fiscais/${id}`, {
        method: 'PATCH',
        body: normalizeNotaFiscalPayload(payload),
      });
    },

    async delete(id) {
      return request(`/notas-fiscais/${id}`, {
        method: 'DELETE',
      });
    },
  },
};

const legalModels = {
  async list() {
    return request(PLAN_RULES_2027 ? '/legal-models/v2' : '/legal-models');
  },

  async get(id) {
    return request(`/legal-models${PLAN_RULES_2027 ? "/v2" : ""}/${id}`);
  },
};

const auditTickets = {
  async list() {
    return request('/audit-tickets');
  },

  async get(id) {
    return request(`/audit-tickets/${id}`);
  },

  async request() {
    return request('/audit-tickets', { method: 'POST' });
  },
};

const supportTickets = {
  async list() {
    return request('/support-tickets');
  },

  async get(id) {
    return request(`/support-tickets/${id}`);
  },

  async create(message) {
    return request('/support-tickets', {
      method: 'POST',
      body: { message },
    });
  },

  async reply(id, message) {
    return request(`/support-tickets/${id}/messages`, {
      method: 'POST',
      body: { message },
    });
  },

  async finalize(id) {
    return request(`/support-tickets/${id}/finalize`, {
      method: 'PATCH',
    });
  },
};

const billing = {
  async createCheckout({ plan }) {
    return request('/billing/checkout', {
      method: 'POST',
      body: { plan },
    });
  },

  async cancelSubscription() {
    return request('/billing/subscription/cancel', {
      method: 'POST',
    });
  },
};

const cashback = {
  async overview() {
    return request('/cashback/overview');
  },

  async enroll(payload) {
    return request('/cashback/enroll', {
      method: 'POST',
      body: payload,
    });
  },

  async updatePixKey(payload) {
    return request('/cashback/pix-key', {
      method: 'PATCH',
      body: payload,
    });
  },

  async requestWithdrawal() {
    return request('/cashback/withdrawals', {
      method: 'POST',
    });
  },

  async redeemCoupons(payload) {
    return request('/cashback/coupons/redeem', {
      method: 'POST',
      body: payload,
    });
  },

  async prizes() {
    return request('/cashback/prizes');
  },
};

const refundAdvance = {
  listModels() { return request('/refund-advance/models'); },
  listRequests() { return request('/refund-advance/requests'); },
  createRequest(payload) { return request('/refund-advance/requests', { method: 'POST', body: payload }); },
  saveRegistration(id, payload) { return request(`/refund-advance/requests/${id}/registration-form`, { method: 'PATCH', body: payload }); },
  acceptProposal(id) { return request(`/refund-advance/requests/${id}/accept-proposal`, { method: 'POST' }); },
  createCardSetup(id) { return request(`/refund-advance/requests/${id}/card-setup`, { method: 'POST' }); },
  uploadDocument(id, { type, label, file }) {
    const form = new FormData();
    form.append('type', type);
    form.append('label', label);
    form.append('file', file);
    return request(`/refund-advance/requests/${id}/documents`, { method: 'POST', body: form });
  },
  deleteDocument(id, documentId) { return request(`/refund-advance/requests/${id}/documents/${documentId}`, { method: 'DELETE' }); },
};

const integrations = {
  Core: {
    async UploadFile({ file }) {
      if (file?.size > MAX_UPLOAD_SIZE_BYTES) {
        throw new Error(UPLOAD_SIZE_ERROR_MESSAGE);
      }

      const form = new FormData();
      form.append('file', file);

      const response = await request('/upload/file', {
        method: 'POST',
        body: form,
      });

      return {
        ...response,
        file_url: response.file_url ?? response.url,
      };
    },

    async InvokeLLM(payload) {
      return request('/ai/extract-nota', {
        method: 'POST',
        body: payload,
      });
    },
  },
};

const appLogs = {
  async logUserInApp(_pageName) {
    return { success: true };
  },
};

export const base44 = {
  auth,
  entities,
  integrations,
  legalModels,
  auditTickets,
  supportTickets,
  billing,
  cashback,
  refundAdvance,
  appLogs,
};
