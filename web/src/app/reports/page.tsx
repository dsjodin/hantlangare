'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { getCurrentUser, canAccessAdmin } from '@/lib/auth';
import { handleApiError, getTodayDate } from '@/lib/utils';
import ReportTable from '@/components/display/ReportTable';
import StatCard from '@/components/display/StatCard';
import type { User, Site, Entry, ReportFilter } from '@/lib/types';

export default function ReportsPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<ReportFilter>({
    start_date: getTodayDate(),
    end_date: getTodayDate(),
  });

  useEffect(() => {
    loadUserAndData();
  }, []);

  useEffect(() => {
    if (user) {
      loadEntries();
    }
  }, [filter, user]);

  const loadUserAndData = async () => {
    try {
      setLoading(true);
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        router.push('/auth?redirect=/reports');
        return;
      }

      setUser(currentUser);

      // Load user's sites for filtering
      const userSites = await api.getUserSites(currentUser.id);
      setSites(userSites);

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const loadEntries = async () => {
    try {
      setError(null);

      // Build filter - non-admins can only see their own entries
      const apiFilter: ReportFilter = {
        ...filter,
        user_id: canAccessAdmin(user) ? filter.user_id : user!.id,
      };

      const data = await api.getEntries(apiFilter);
      setEntries(data);
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const calculateStats = () => {
    const totalHours = entries.reduce((sum, entry) => sum + entry.worked_hours, 0);
    const totalEntries = entries.length;
    const uniqueDays = new Set(entries.map((e) => e.date)).size;
    const avgHoursPerDay = uniqueDays > 0 ? totalHours / uniqueDays : 0;

    return {
      totalEntries,
      totalHours: totalHours.toFixed(2),
      avgHoursPerDay: avgHoursPerDay.toFixed(2),
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
        <p className="text-gray-600">
          View and analyze time entries for {user?.name}
        </p>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              id="start_date"
              value={filter.start_date || ''}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, start_date: e.target.value }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              id="end_date"
              value={filter.end_date || ''}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, end_date: e.target.value }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="site_id" className="block text-sm font-medium text-gray-700 mb-1">
              Site
            </label>
            <select
              id="site_id"
              value={filter.site_id || ''}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, site_id: e.target.value || undefined }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">All Sites</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Entries"
          value={stats.totalEntries}
          color="primary"
        />
        <StatCard
          title="Total Hours"
          value={`${stats.totalHours}h`}
          color="success"
        />
        <StatCard
          title="Avg Hours/Day"
          value={`${stats.avgHoursPerDay}h`}
          color="warning"
        />
      </div>

      {/* Report Table */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <ReportTable entries={entries} loading={false} />
      </div>
    </div>
  );
}
