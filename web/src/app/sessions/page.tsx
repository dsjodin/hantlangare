'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError, formatDateTime, getCurrentTime } from '@/lib/utils';
import type { User, Site, Session } from '@/lib/types';

export default function SessionsPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUserAndSession();
  }, []);

  const loadUserAndSession = async () => {
    try {
      setLoading(true);
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        router.push('/auth?redirect=/sessions');
        return;
      }

      setUser(currentUser);

      // Load user's sites
      const userSites = await api.getUserSites(currentUser.id);
      setSites(userSites);

      // Check for active session
      const session = await api.getActiveSession(currentUser.id);
      setActiveSession(session);

      if (session && session.site_id) {
        setSelectedSiteId(session.site_id);
      } else if (userSites.length === 1) {
        setSelectedSiteId(userSites[0].id);
      }

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleClockIn = async () => {
    if (!user || !selectedSiteId) {
      setError('Please select a site');
      return;
    }

    try {
      setActionLoading(true);
      setError(null);

      const session = await api.clockIn({
        user_id: user.id,
        site_id: selectedSiteId,
      });

      setActiveSession(session);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!activeSession) return;

    try {
      setActionLoading(true);
      setError(null);

      await api.clockOut(activeSession.id, {
        clock_out: new Date().toISOString(),
      });

      setActiveSession(null);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setActionLoading(false);
    }
  };

  const getSessionDuration = (): string => {
    if (!activeSession || !activeSession.clock_in) return '0:00';

    const start = new Date(activeSession.clock_in);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}:${minutes.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Work Sessions</h1>
        <p className="text-gray-600 mb-6">
          Clock in and out for {user?.name}
        </p>

        {error && (
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-6">
            <p className="text-danger-700">{error}</p>
          </div>
        )}

        {/* Active Session Display */}
        {activeSession ? (
          <div className="space-y-6">
            <div className="bg-success-50 border border-success-200 rounded-lg p-6">
              <div className="text-center mb-4">
                <div className="text-4xl mb-2">⏱️</div>
                <h2 className="text-2xl font-bold text-success-900 mb-1">
                  Currently Clocked In
                </h2>
                <p className="text-success-700">
                  {activeSession.site?.name || 'Unknown Site'}
                </p>
              </div>

              <div className="border-t border-success-200 pt-4 mt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Clock In:</span>
                  <span className="text-sm text-gray-900">
                    {formatDateTime(activeSession.clock_in)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-700">Duration:</span>
                  <span className="text-lg font-bold text-success-600">
                    {getSessionDuration()}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleClockOut}
              disabled={actionLoading}
              className="w-full bg-danger-600 text-white py-4 rounded-md hover:bg-danger-700 transition font-bold text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {actionLoading ? 'Clocking Out...' : 'Clock Out'}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Site Selection */}
            <div>
              <label htmlFor="site" className="block text-sm font-medium text-gray-700 mb-2">
                Select Site
              </label>
              <select
                id="site"
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              >
                <option value="">Choose a site...</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name} ({site.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Current Time Display */}
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 text-center">
              <p className="text-sm text-gray-600 mb-2">Current Time</p>
              <p className="text-3xl font-bold text-primary-600">{getCurrentTime()}</p>
            </div>

            <button
              onClick={handleClockIn}
              disabled={!selectedSiteId || actionLoading}
              className="w-full bg-success-600 text-white py-4 rounded-md hover:bg-success-700 transition font-bold text-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {actionLoading ? 'Clocking In...' : 'Clock In'}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => router.push('/log')}
          className="text-primary-600 hover:text-primary-700 transition text-sm"
        >
          Or manually log time instead →
        </button>
      </div>
    </div>
  );
}
