'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { hasAuthCookie } from '@/lib/auth';
import { handleApiError } from '@/lib/utils';
import WorkerSelectList from '@/components/forms/WorkerSelectList';
import PINInput from '@/components/forms/PINInput';
import MagicLinkForm from '@/components/forms/MagicLinkForm';
import type { Site, SiteAuthSettings, User } from '@/lib/types';

export default function SitePage() {
  const params = useParams();
  const router = useRouter();
  const siteCode = params.siteCode as string;

  const [loading, setLoading] = useState(true);
  const [site, setSite] = useState<Site | null>(null);
  const [authSettings, setAuthSettings] = useState<SiteAuthSettings | null>(null);
  const [workers, setWorkers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [authStep, setAuthStep] = useState<'select' | 'pin' | 'magic' | 'authenticated'>('select');
  const [pinError, setPinError] = useState<string | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  useEffect(() => {
    loadSiteData();
  }, [siteCode]);

  const loadSiteData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check for existing authentication
      if (hasAuthCookie()) {
        // User already authenticated, redirect to log page
        router.push(`/log?site=${siteCode}`);
        return;
      }

      // Load site details
      const siteData = await api.getSiteByCode(siteCode);
      setSite(siteData);

      // Load auth settings
      const settings = await api.getSiteAuthSettings(siteCode);
      setAuthSettings(settings);

      // Load workers if quick select is enabled
      if (settings.quick_select_enabled) {
        const siteWorkers = await api.getSiteUsers(siteData.id);
        setWorkers(siteWorkers);
      }

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleWorkerSelect = async (user: User) => {
    setSelectedUser(user);

    // If PIN is required and user has a PIN, show PIN input
    if (authSettings?.pin_enabled && (user.pin || authSettings.pin_required)) {
      setAuthStep('pin');
    } else {
      // Auto-login with quick select
      await handleLogin(user.id);
    }
  };

  const handlePINComplete = async (pin: string) => {
    if (!selectedUser) return;

    try {
      setPinError(null);
      const response = await api.login({
        user_id: selectedUser.id,
        pin,
        site_code: siteCode,
      });

      if (response.success) {
        router.push(`/log?site=${siteCode}`);
      } else {
        setPinError(response.message || 'Invalid PIN');
      }
    } catch (err) {
      setPinError(handleApiError(err));
    }
  };

  const handleLogin = async (userId: string) => {
    try {
      const response = await api.login({
        user_id: userId,
        site_code: siteCode,
      });

      if (response.success) {
        router.push(`/log?site=${siteCode}`);
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const handleMagicLinkSubmit = async (email?: string, phone?: string) => {
    try {
      setError(null);
      await api.requestMagicLink({
        email,
        phone,
        site_code: siteCode,
      });
      setMagicLinkSent(true);
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading site...</p>
        </div>
      </div>
    );
  }

  if (error && !site) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-6 text-center">
          <h2 className="text-xl font-bold text-danger-900 mb-2">Site Not Found</h2>
          <p className="text-danger-700 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Site Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{site?.name}</h1>
        <p className="text-sm text-gray-600">Site Code: {siteCode}</p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-6">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Authentication Steps */}
      <div className="bg-white rounded-lg shadow-md p-6">
        {authStep === 'select' && authSettings?.quick_select_enabled && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Select Your Name</h2>
            <WorkerSelectList workers={workers} onSelect={handleWorkerSelect} />

            {authSettings.magic_link_enabled && (
              <div className="mt-6">
                <button
                  onClick={() => setAuthStep('magic')}
                  className="w-full text-primary-600 text-sm hover:text-primary-700 transition"
                >
                  Or use email/phone instead
                </button>
              </div>
            )}
          </div>
        )}

        {authStep === 'select' && !authSettings?.quick_select_enabled && authSettings?.magic_link_enabled && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Sign In</h2>
            <MagicLinkForm onSubmit={handleMagicLinkSubmit} />
            {magicLinkSent && (
              <div className="mt-4 bg-success-50 border border-success-200 rounded-lg p-4">
                <p className="text-success-700">
                  Magic link sent! Check your email or phone.
                </p>
              </div>
            )}
          </div>
        )}

        {authStep === 'pin' && selectedUser && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Enter PIN</h2>
            <p className="text-sm text-gray-600 mb-6">
              Hi {selectedUser.name}, please enter your PIN
            </p>
            <PINInput onComplete={handlePINComplete} error={pinError || undefined} />
            <button
              onClick={() => {
                setAuthStep('select');
                setSelectedUser(null);
                setPinError(null);
              }}
              className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800 transition"
            >
              ← Back to selection
            </button>
          </div>
        )}

        {authStep === 'magic' && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Magic Link</h2>
            <MagicLinkForm onSubmit={handleMagicLinkSubmit} />
            {magicLinkSent && (
              <div className="mt-4 bg-success-50 border border-success-200 rounded-lg p-4">
                <p className="text-success-700">
                  Magic link sent! Check your email or phone.
                </p>
              </div>
            )}
            {authSettings?.quick_select_enabled && (
              <button
                onClick={() => setAuthStep('select')}
                className="w-full mt-4 text-sm text-gray-600 hover:text-gray-800 transition"
              >
                ← Back to worker selection
              </button>
            )}
          </div>
        )}

        {!authSettings?.quick_select_enabled &&
          !authSettings?.magic_link_enabled &&
          !authSettings?.pin_enabled && (
            <div className="text-center py-8">
              <p className="text-gray-600">
                No authentication methods are configured for this site.
                <br />
                Please contact your administrator.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
