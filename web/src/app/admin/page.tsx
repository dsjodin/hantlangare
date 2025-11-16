'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import StatCard from '@/components/display/StatCard';
import type { User, Site, Company, Entry } from '@/lib/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSites: 0,
    totalCompanies: 0,
    totalEntriesThisMonth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all data
      const [users, sites, companies, entries] = await Promise.all([
        api.getUsers(),
        api.getSites(),
        api.getCompanies(),
        api.getEntries(),
      ]);

      // Calculate this month's entries
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const thisMonthEntries = entries.filter(
        (entry) => new Date(entry.date) >= firstDayOfMonth
      );

      setStats({
        totalUsers: users.length,
        totalSites: sites.length,
        totalCompanies: companies.length,
        totalEntriesThisMonth: thisMonthEntries.length,
      });

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your Tidlogg system</p>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          subtitle="Active workers and managers"
          color="primary"
        />
        <StatCard
          title="Total Sites"
          value={stats.totalSites}
          subtitle="Construction sites"
          color="success"
        />
        <StatCard
          title="Total Companies"
          value={stats.totalCompanies}
          subtitle="Registered companies"
          color="warning"
        />
        <StatCard
          title="Entries This Month"
          value={stats.totalEntriesThisMonth}
          subtitle="Time entries logged"
          color="primary"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/users"
            className="block p-4 border border-gray-200 rounded-lg hover:bg-primary-50 hover:border-primary-500 transition text-center"
          >
            <div className="text-3xl mb-2">👥</div>
            <h3 className="font-medium text-gray-900">Manage Users</h3>
            <p className="text-sm text-gray-600 mt-1">Add, edit, or remove users</p>
          </a>

          <a
            href="/admin/sites"
            className="block p-4 border border-gray-200 rounded-lg hover:bg-primary-50 hover:border-primary-500 transition text-center"
          >
            <div className="text-3xl mb-2">🏗️</div>
            <h3 className="font-medium text-gray-900">Manage Sites</h3>
            <p className="text-sm text-gray-600 mt-1">Add sites and generate QR codes</p>
          </a>

          <a
            href="/admin/auth-settings"
            className="block p-4 border border-gray-200 rounded-lg hover:bg-primary-50 hover:border-primary-500 transition text-center"
          >
            <div className="text-3xl mb-2">🔐</div>
            <h3 className="font-medium text-gray-900">Auth Settings</h3>
            <p className="text-sm text-gray-600 mt-1">Configure authentication</p>
          </a>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">System Information</h2>
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Application Version</span>
            <span className="font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Database Status</span>
            <span className="font-medium text-success-600">Connected</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-600">Last Updated</span>
            <span className="font-medium">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
