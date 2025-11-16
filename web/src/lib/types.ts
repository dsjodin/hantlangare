// User types
export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  company_id: string;
  role: 'admin' | 'manager' | 'worker';
  pin?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateUserDTO {
  email?: string;
  phone?: string;
  name: string;
  company_id: string;
  role: 'admin' | 'manager' | 'worker';
  pin?: string;
  is_active?: boolean;
}

export interface UpdateUserDTO {
  email?: string;
  phone?: string;
  name?: string;
  role?: 'admin' | 'manager' | 'worker';
  pin?: string;
  is_active?: boolean;
}

// Company types
export interface Company {
  id: string;
  name: string;
  org_number?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCompanyDTO {
  name: string;
  org_number?: string;
  is_active?: boolean;
}

export interface UpdateCompanyDTO {
  name?: string;
  org_number?: string;
  is_active?: boolean;
}

// Site types
export interface Site {
  id: string;
  code: string;
  name: string;
  company_id: string;
  address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  company?: Company;
}

export interface CreateSiteDTO {
  code: string;
  name: string;
  company_id: string;
  address?: string;
  is_active?: boolean;
}

export interface UpdateSiteDTO {
  code?: string;
  name?: string;
  address?: string;
  is_active?: boolean;
}

// Time entry types
export interface Entry {
  id: string;
  user_id: string;
  site_id: string;
  date: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  worked_hours: number;
  task_description?: string;
  comment?: string;
  created_at: string;
  updated_at: string;
  user?: User;
  site?: Site;
}

export interface CreateEntryDTO {
  user_id: string;
  site_id: string;
  date: string;
  start_time: string;
  end_time: string;
  break_minutes?: number;
  task_description?: string;
  comment?: string;
}

export interface UpdateEntryDTO {
  date?: string;
  start_time?: string;
  end_time?: string;
  break_minutes?: number;
  task_description?: string;
  comment?: string;
}

// Session types
export interface Session {
  id: string;
  user_id: string;
  site_id: string;
  clock_in: string;
  clock_out?: string;
  created_at: string;
  updated_at: string;
  user?: User;
  site?: Site;
}

export interface CreateSessionDTO {
  user_id: string;
  site_id: string;
}

export interface ClockOutDTO {
  clock_out: string;
}

// Authentication types
export interface AuthSettings {
  id: string;
  company_id?: string;
  site_id?: string;
  quick_select_enabled: boolean;
  pin_enabled: boolean;
  pin_required: boolean;
  magic_link_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface UpdateAuthSettingsDTO {
  quick_select_enabled?: boolean;
  pin_enabled?: boolean;
  pin_required?: boolean;
  magic_link_enabled?: boolean;
}

export interface SiteAuthSettings {
  site_id: string;
  site_code: string;
  site_name: string;
  quick_select_enabled: boolean;
  pin_enabled: boolean;
  pin_required: boolean;
  magic_link_enabled: boolean;
}

export interface LoginRequest {
  user_id?: string;
  pin?: string;
  email?: string;
  phone?: string;
  site_code?: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  message?: string;
}

export interface MagicLinkRequest {
  email?: string;
  phone?: string;
  site_code: string;
}

export interface MagicLinkResponse {
  success: boolean;
  message: string;
}

// Report types
export interface ReportFilter {
  company_id?: string;
  site_id?: string;
  user_id?: string;
  start_date?: string;
  end_date?: string;
}

export interface ReportSummary {
  total_entries: number;
  total_hours: number;
  total_workers: number;
  average_hours_per_day: number;
}

// User-Site assignment types
export interface UserSiteAssignment {
  user_id: string;
  site_id: string;
  assigned_at: string;
}

// API response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Form types
export interface TimeEntryFormData {
  date: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  task_description: string;
  comment: string;
}

export interface UserFormData {
  email: string;
  phone: string;
  name: string;
  company_id: string;
  role: 'admin' | 'manager' | 'worker';
  pin: string;
  is_active: boolean;
}

export interface SiteFormData {
  code: string;
  name: string;
  company_id: string;
  address: string;
  is_active: boolean;
}
