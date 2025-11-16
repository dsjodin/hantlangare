import type { User } from './types';
import { api } from './api';

export async function getCurrentUser(): Promise<User | null> {
  try {
    const user = await api.getCurrentUser();
    return user;
  } catch (error) {
    return null;
  }
}

export function isAdmin(user: User | null): boolean {
  return user?.role === 'admin';
}

export function isManager(user: User | null): boolean {
  return user?.role === 'manager' || user?.role === 'admin';
}

export function isWorker(user: User | null): boolean {
  return user?.role === 'worker';
}

export function canAccessAdmin(user: User | null): boolean {
  return isManager(user);
}

export async function logout(): Promise<void> {
  try {
    await api.logout();
  } catch (error) {
    console.error('Logout error:', error);
  }
}

export function setAuthCookie(token: string, maxAge: number = 86400): void {
  // Set cookie with secure flags
  document.cookie = `auth_token=${token}; max-age=${maxAge}; path=/; SameSite=Lax; ${
    process.env.NODE_ENV === 'production' ? 'Secure;' : ''
  }`;
}

export function clearAuthCookie(): void {
  document.cookie = 'auth_token=; max-age=0; path=/;';
}

export function getAuthCookie(): string | null {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'auth_token') {
      return value;
    }
  }
  return null;
}

export function hasAuthCookie(): boolean {
  return getAuthCookie() !== null;
}
