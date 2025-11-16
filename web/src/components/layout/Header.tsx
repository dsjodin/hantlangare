'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getCurrentUser, logout } from '@/lib/auth';
import type { User } from '@/lib/types';

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    getCurrentUser().then(setUser);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push('/');
  };

  const isActive = (path: string) => pathname === path;

  return (
    <header className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold">
            Tidlogg
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            {user && (
              <>
                <Link
                  href="/log"
                  className={`hover:text-primary-200 transition ${
                    isActive('/log') ? 'font-bold' : ''
                  }`}
                >
                  Log Time
                </Link>
                <Link
                  href="/sessions"
                  className={`hover:text-primary-200 transition ${
                    isActive('/sessions') ? 'font-bold' : ''
                  }`}
                >
                  Sessions
                </Link>
                <Link
                  href="/reports"
                  className={`hover:text-primary-200 transition ${
                    isActive('/reports') ? 'font-bold' : ''
                  }`}
                >
                  Reports
                </Link>
                {(user.role === 'admin' || user.role === 'manager') && (
                  <Link
                    href="/admin"
                    className={`hover:text-primary-200 transition ${
                      pathname.startsWith('/admin') ? 'font-bold' : ''
                    }`}
                  >
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm">
                  {user.name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-white text-primary-600 px-4 py-2 rounded-md hover:bg-primary-50 transition font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="bg-white text-primary-600 px-4 py-2 rounded-md hover:bg-primary-50 transition font-medium"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-primary-500">
            <nav className="flex flex-col space-y-3">
              {user ? (
                <>
                  <div className="pb-3 border-b border-primary-500">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-primary-200">{user.role}</p>
                  </div>
                  <Link
                    href="/log"
                    className={`hover:text-primary-200 transition ${
                      isActive('/log') ? 'font-bold' : ''
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Log Time
                  </Link>
                  <Link
                    href="/sessions"
                    className={`hover:text-primary-200 transition ${
                      isActive('/sessions') ? 'font-bold' : ''
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sessions
                  </Link>
                  <Link
                    href="/reports"
                    className={`hover:text-primary-200 transition ${
                      isActive('/reports') ? 'font-bold' : ''
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Reports
                  </Link>
                  {(user.role === 'admin' || user.role === 'manager') && (
                    <Link
                      href="/admin"
                      className={`hover:text-primary-200 transition ${
                        pathname.startsWith('/admin') ? 'font-bold' : ''
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="bg-white text-primary-600 px-4 py-2 rounded-md hover:bg-primary-50 transition font-medium text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  className="bg-white text-primary-600 px-4 py-2 rounded-md hover:bg-primary-50 transition font-medium text-center"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
