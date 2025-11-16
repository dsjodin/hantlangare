'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import AuthSettingsPanel from '@/components/admin/AuthSettingsPanel';
import type { Company, Site, AuthSettings, UpdateAuthSettingsDTO } from '@/lib/types';

export default function AuthSettingsPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [settings, setSettings] = useState<AuthSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCompaniesAndSites();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      loadSettings();
    }
  }, [selectedCompanyId, selectedSiteId]);

  const loadCompaniesAndSites = async () => {
    try {
      setLoading(true);
      const [companiesData, sitesData] = await Promise.all([
        api.getCompanies(),
        api.getSites(),
      ]);

      setCompanies(companiesData);
      setSites(sitesData);

      if (companiesData.length > 0) {
        setSelectedCompanyId(companiesData[0].id);
      }

      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const loadSettings = async () => {
    try {
      setError(null);
      const settingsData = await api.getAuthSettings(
        selectedCompanyId,
        selectedSiteId || undefined
      );

      if (settingsData.length > 0) {
        setSettings(settingsData[0]);
      } else {
        // Create default settings if none exist
        const newSettings = await api.createAuthSettings(
          selectedCompanyId,
          selectedSiteId || undefined
        );
        setSettings(newSettings);
      }
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const handleSaveSettings = async (data: UpdateAuthSettingsDTO) => {
    if (!settings) return;

    try {
      setError(null);
      const updated = await api.updateAuthSettings(settings.id, data);
      setSettings(updated);
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    }
  };

  const filteredSites = sites.filter((site) => site.company_id === selectedCompanyId);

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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Authentication Settings</h1>
        <p className="text-gray-600">
          Configure how workers authenticate at your sites
        </p>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Company and Site Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Select Scope</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <select
              id="company"
              value={selectedCompanyId}
              onChange={(e) => {
                setSelectedCompanyId(e.target.value);
                setSelectedSiteId('');
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="site" className="block text-sm font-medium text-gray-700 mb-1">
              Site (optional)
            </label>
            <select
              id="site"
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Company-wide settings</option>
              {filteredSites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} ({site.code})
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Site-specific settings override company-wide settings
            </p>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      {settings && (
        <AuthSettingsPanel settings={settings} onSave={handleSaveSettings} />
      )}
    </div>
  );
}
