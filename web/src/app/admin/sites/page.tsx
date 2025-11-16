'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import SiteForm from '@/components/forms/SiteForm';
import type { Site, Company, SiteFormData } from '@/lib/types';

export default function SitesPage() {
  const router = useRouter();

  const [sites, setSites] = useState<Site[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sitesData, companiesData] = await Promise.all([
        api.getSites(),
        api.getCompanies(),
      ]);

      setSites(sitesData);
      setCompanies(companiesData);
      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleCreateSite = async (data: Partial<SiteFormData>) => {
    try {
      setError(null);
      await api.createSite({
        code: data.code!,
        name: data.name!,
        company_id: data.company_id!,
        address: data.address,
        is_active: data.is_active,
      });

      setShowCreateForm(false);
      loadData();
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    }
  };

  const handleDeleteSite = async (siteId: string) => {
    if (!confirm('Are you sure you want to delete this site?')) {
      return;
    }

    try {
      setError(null);
      await api.deleteSite(siteId);
      loadData();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const filteredSites = sites.filter(
    (site) =>
      site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      site.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading sites...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sites</h1>
          <p className="text-gray-600">Manage construction sites and QR codes</p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 transition font-medium"
        >
          {showCreateForm ? 'Cancel' : '+ Create Site'}
        </button>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Site</h2>
          <SiteForm companies={companies} onSubmit={handleCreateSite} />
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <input
          type="text"
          placeholder="Search by name or code..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Sites Grid */}
      {filteredSites.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600">
            {searchTerm ? 'No sites found matching your search' : 'No sites yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSites.map((site) => (
            <div key={site.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{site.name}</h3>
                  <p className="text-sm text-gray-600">Code: {site.code}</p>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    site.is_active
                      ? 'bg-success-100 text-success-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {site.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {site.address && (
                <p className="text-sm text-gray-600 mb-4">{site.address}</p>
              )}

              <div className="border-t border-gray-200 pt-4 mt-4 flex space-x-2">
                <button
                  onClick={() => router.push(`/admin/sites/${site.id}`)}
                  className="flex-1 bg-primary-600 text-white py-2 rounded-md hover:bg-primary-700 transition text-sm font-medium"
                >
                  View QR Code
                </button>
                <button
                  onClick={() => handleDeleteSite(site.id)}
                  className="px-4 py-2 bg-danger-600 text-white rounded-md hover:bg-danger-700 transition text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
