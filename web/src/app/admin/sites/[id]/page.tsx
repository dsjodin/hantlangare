'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import SiteForm from '@/components/forms/SiteForm';
import QRCodeDisplay from '@/components/admin/QRCodeDisplay';
import type { Site, Company, SiteFormData } from '@/lib/types';

export default function SiteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const siteId = params.id as string;

  const [site, setSite] = useState<Site | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'qr' | 'edit'>('qr');

  useEffect(() => {
    loadData();
  }, [siteId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [siteData, companiesData] = await Promise.all([
        api.getSite(siteId),
        api.getCompanies(),
      ]);

      setSite(siteData);
      setCompanies(companiesData);
      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleUpdateSite = async (data: Partial<SiteFormData>) => {
    try {
      setError(null);
      await api.updateSite(siteId, {
        name: data.name,
        address: data.address,
        is_active: data.is_active,
      });

      router.push('/admin/sites');
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading site...</p>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="bg-danger-50 border border-danger-200 rounded-lg p-6">
        <p className="text-danger-700">Site not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{site.name}</h1>
          <p className="text-gray-600">Site Code: {site.code}</p>
        </div>
        <button
          onClick={() => router.push('/admin/sites')}
          className="text-primary-600 hover:text-primary-700 transition"
        >
          ← Back to Sites
        </button>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('qr')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition ${
              activeTab === 'qr'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            QR Code
          </button>
          <button
            onClick={() => setActiveTab('edit')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition ${
              activeTab === 'edit'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Edit Site
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'qr' && (
        <QRCodeDisplay siteCode={site.code} siteName={site.name} />
      )}

      {activeTab === 'edit' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Site Information</h2>
          <SiteForm
            companies={companies}
            initialData={{
              code: site.code,
              name: site.name,
              company_id: site.company_id,
              address: site.address || '',
              is_active: site.is_active,
            }}
            onSubmit={handleUpdateSite}
            isEdit
          />
        </div>
      )}
    </div>
  );
}
