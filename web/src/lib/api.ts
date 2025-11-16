import type {
  User,
  CreateUserDTO,
  UpdateUserDTO,
  Company,
  CreateCompanyDTO,
  UpdateCompanyDTO,
  Site,
  CreateSiteDTO,
  UpdateSiteDTO,
  Entry,
  CreateEntryDTO,
  UpdateEntryDTO,
  Session,
  CreateSessionDTO,
  ClockOutDTO,
  AuthSettings,
  UpdateAuthSettingsDTO,
  SiteAuthSettings,
  LoginRequest,
  LoginResponse,
  MagicLinkRequest,
  MagicLinkResponse,
  ReportFilter,
  UserSiteAssignment,
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      credentials: 'include', // Include cookies
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unknown error occurred');
    }
  }

  // Authentication
  async login(data: LoginRequest): Promise<LoginResponse> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async requestMagicLink(data: MagicLinkRequest): Promise<MagicLinkResponse> {
    return this.request<MagicLinkResponse>('/auth/magic-link', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyMagicLink(token: string): Promise<LoginResponse> {
    return this.request<LoginResponse>(`/auth/magic-link/verify/${token}`, {
      method: 'GET',
    });
  }

  async logout(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  // Users
  async getUsers(companyId?: string): Promise<User[]> {
    const query = companyId ? `?company_id=${companyId}` : '';
    return this.request<User[]>(`/users${query}`);
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(data: CreateUserDTO): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id: string, data: UpdateUserDTO): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Companies
  async getCompanies(): Promise<Company[]> {
    return this.request<Company[]>('/companies');
  }

  async getCompany(id: string): Promise<Company> {
    return this.request<Company>(`/companies/${id}`);
  }

  async createCompany(data: CreateCompanyDTO): Promise<Company> {
    return this.request<Company>('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCompany(id: string, data: UpdateCompanyDTO): Promise<Company> {
    return this.request<Company>(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCompany(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/companies/${id}`, {
      method: 'DELETE',
    });
  }

  // Sites
  async getSites(companyId?: string): Promise<Site[]> {
    const query = companyId ? `?company_id=${companyId}` : '';
    return this.request<Site[]>(`/sites${query}`);
  }

  async getSite(id: string): Promise<Site> {
    return this.request<Site>(`/sites/${id}`);
  }

  async getSiteByCode(code: string): Promise<Site> {
    return this.request<Site>(`/sites/code/${code}`);
  }

  async createSite(data: CreateSiteDTO): Promise<Site> {
    return this.request<Site>('/sites', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSite(id: string, data: UpdateSiteDTO): Promise<Site> {
    return this.request<Site>(`/sites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSite(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/sites/${id}`, {
      method: 'DELETE',
    });
  }

  // Entries
  async getEntries(filter?: ReportFilter): Promise<Entry[]> {
    const params = new URLSearchParams();
    if (filter?.company_id) params.append('company_id', filter.company_id);
    if (filter?.site_id) params.append('site_id', filter.site_id);
    if (filter?.user_id) params.append('user_id', filter.user_id);
    if (filter?.start_date) params.append('start_date', filter.start_date);
    if (filter?.end_date) params.append('end_date', filter.end_date);

    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<Entry[]>(`/entries${query}`);
  }

  async getEntry(id: string): Promise<Entry> {
    return this.request<Entry>(`/entries/${id}`);
  }

  async createEntry(data: CreateEntryDTO): Promise<Entry> {
    return this.request<Entry>('/entries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEntry(id: string, data: UpdateEntryDTO): Promise<Entry> {
    return this.request<Entry>(`/entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEntry(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/entries/${id}`, {
      method: 'DELETE',
    });
  }

  // Sessions
  async getSessions(userId?: string): Promise<Session[]> {
    const query = userId ? `?user_id=${userId}` : '';
    return this.request<Session[]>(`/sessions${query}`);
  }

  async getActiveSession(userId: string): Promise<Session | null> {
    return this.request<Session | null>(`/sessions/active/${userId}`);
  }

  async clockIn(data: CreateSessionDTO): Promise<Session> {
    return this.request<Session>('/sessions/clock-in', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async clockOut(sessionId: string, data?: ClockOutDTO): Promise<Session> {
    return this.request<Session>(`/sessions/${sessionId}/clock-out`, {
      method: 'PUT',
      body: JSON.stringify(data || {}),
    });
  }

  // Auth Settings
  async getAuthSettings(companyId?: string, siteId?: string): Promise<AuthSettings[]> {
    const params = new URLSearchParams();
    if (companyId) params.append('company_id', companyId);
    if (siteId) params.append('site_id', siteId);

    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<AuthSettings[]>(`/auth-settings${query}`);
  }

  async getSiteAuthSettings(siteCode: string): Promise<SiteAuthSettings> {
    return this.request<SiteAuthSettings>(`/auth-settings/site/${siteCode}`);
  }

  async updateAuthSettings(
    id: string,
    data: UpdateAuthSettingsDTO
  ): Promise<AuthSettings> {
    return this.request<AuthSettings>(`/auth-settings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createAuthSettings(
    companyId: string,
    siteId?: string
  ): Promise<AuthSettings> {
    return this.request<AuthSettings>('/auth-settings', {
      method: 'POST',
      body: JSON.stringify({ company_id: companyId, site_id: siteId }),
    });
  }

  // User-Site Assignments
  async getUserSites(userId: string): Promise<Site[]> {
    return this.request<Site[]>(`/users/${userId}/sites`);
  }

  async getSiteUsers(siteId: string): Promise<User[]> {
    return this.request<User[]>(`/sites/${siteId}/users`);
  }

  async assignUserToSite(userId: string, siteId: string): Promise<UserSiteAssignment> {
    return this.request<UserSiteAssignment>(`/users/${userId}/sites/${siteId}`, {
      method: 'POST',
    });
  }

  async removeUserFromSite(userId: string, siteId: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/users/${userId}/sites/${siteId}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();
export default api;
