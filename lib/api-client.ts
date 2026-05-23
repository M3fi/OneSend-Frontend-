// API Client for frontend
// Centralized HTTP client for making API calls

const API_BASE = '/api'

interface ApiError {
  code: string
  message: string
  errors?: Record<string, string[]>
}

interface ApiResponse<T> {
  data?: T
  error?: ApiError
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint}`

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // Include cookies
    ...options,
  }

  try {
    const response = await fetch(url, config)

    if (response.status === 204) {
      return { data: undefined as T }
    }

    const data = await response.json()

    if (!response.ok) {
      return { error: data.error }
    }

    return { data }
  } catch (error) {
    return {
      error: {
        code: 'NETWORK_ERROR',
        message: error instanceof Error ? error.message : 'Network error',
      },
    }
  }
}

// API methods
export const api = {
  // Auth
  auth: {
    login: (email: string, password: string) =>
      request<{ user: any; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),

    register: (email: string, password: string, name: string) =>
      request<{ user: any; token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      }),

    logout: () =>
      request('/auth/logout', { method: 'POST' }),

    me: () =>
      request<{ id: string; email: string; name: string; role: string }>('/auth/me'),
  },

  // Contacts
  contacts: {
    list: (params?: Record<string, string>) => {
      const query = params ? `?${new URLSearchParams(params)}` : ''
      return request<{ data: any[]; pagination: any }>(`/contacts${query}`)
    },

    get: (id: string) =>
      request<any>(`/contacts/${id}`),

    create: (data: any) =>
      request<any>('/contacts', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    update: (id: string, data: any) =>
      request<any>(`/contacts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),

    delete: (id: string) =>
      request(`/contacts/${id}`, { method: 'DELETE' }),

    tags: () =>
      request<{ tags: string[] }>('/contacts/tags'),
  },

  // Messages
  messages: {
    list: (params?: Record<string, string>) => {
      const query = params ? `?${new URLSearchParams(params)}` : ''
      return request<{ data: any[]; pagination: any }>(`/messages${query}`)
    },

    get: (id: string) =>
      request<any>(`/messages/${id}`),

    send: (data: { content: string; channelId: string; contactId: string }) =>
      request<{ message: any; success: boolean; error?: string }>('/messages/send', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    bulkSend: (data: { content: string; recipients: { contactId: string; channelId: string }[] }) =>
      request<{ results: any[]; totalSent: number; totalFailed: number }>('/messages/bulk-send', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    history: (contactId: string, params?: Record<string, string>) => {
      const query = params ? `?${new URLSearchParams(params)}` : ''
      return request<{ data: any[]; pagination: any }>(`/messages/history/${contactId}${query}`)
    },

    conversations: () =>
      request<{ conversations: any[] }>('/messages/conversations'),
  },

  // Channels
  channels: {
    list: () =>
      request<{ channels: any[]; total: number; enabledCount: number }>('/channels'),

    get: (id: string) =>
      request<any>(`/channels/${id}`),

    toggle: (id: string, enabled: boolean) =>
      request<any>(`/channels/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ enabled }),
      }),
  },

  // Campaigns
  campaigns: {
    list: (params?: Record<string, string>) => {
      const query = params ? `?${new URLSearchParams(params)}` : ''
      return request<{ data: any[]; total: number }>(`/bulk-campaigns${query}`)
    },

    get: (id: string) =>
      request<any>(`/bulk-campaigns/${id}`),

    create: (data: { name: string; scheduledAt?: string | null }) =>
      request<{ id: string; name: string; status: string }>('/bulk-campaigns', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    uploadCsv: (id: string, file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return request<any>(`/bulk-campaigns/${id}/upload-csv`, {
        method: 'POST',
        body: formData,
        headers: {}, // Let browser set content-type for multipart
      })
    },

    schedule: (id: string, scheduledAt?: string | null) =>
      request<any>(`/bulk-campaigns/${id}/schedule`, {
        method: 'POST',
        body: JSON.stringify({ scheduledAt: scheduledAt || null }),
      }),
  },

  // Health
  health: () =>
    request<{ status: string }>('/health'),
}
