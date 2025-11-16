'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/utils';
import TimeEntryForm from '@/components/forms/TimeEntryForm';
import type { User, Site, TimeEntryFormData } from '@/lib/types';

export default function LogPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const siteParam = searchParams.get('site');

  const [user, setUser] = useState<User | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadUserAndSites();
  }, []);

  const loadUserAndSites = async () => {
    try {
      setLoading(true);
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        router.push('/auth?redirect=/log');
        return;
      }

      setUser(currentUser);

      // Load user's sites
      const userSites = await api.getUserSites(currentUser.id);
      setSites(userSites);

      // If site code provided in URL, find and select it
      if (siteParam && userSites.length > 0) {
        const matchingSite = userSites.find((s) => s.code === siteParam);
        if (matchingSite) {
          setSelectedSiteId(matchingSite.id);
        }
      } else if (userSites.length === 1) {
        // Auto-select if only one site
        setSelectedSiteId(userSites[0].id);
      }

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleSubmit = async (data: TimeEntryFormData) => {
    if (!user || !selectedSiteId) {
      setError('Please select a site');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(false);

      await api.createEntry({
        user_id: user.id,
        site_id: selectedSiteId,
        date: data.date,
        start_time: data.start_time,
        end_time: data.end_time,
        break_minutes: data.break_minutes,
        task_description: data.task_description,
        comment: data.comment,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push('/reports');
      }, 2000);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Log Time</h1>
        <p className="text-gray-600 mb-6">
          Record your work hours for {user?.name}
        </p>

        {error && (
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-6">
            <p className="text-danger-700">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-success-50 border border-success-200 rounded-lg p-4 mb-6">
            <p className="text-success-700">
              Time entry submitted successfully! Redirecting to reports...
            </p>
          </div>
        )}

        {/* Site Selection */}
        <div className="mb-6">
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

        {selectedSiteId && (
          <TimeEntryForm onSubmit={handleSubmit} loading={submitting} />
        )}
      </div>
    </div>
  );
}
