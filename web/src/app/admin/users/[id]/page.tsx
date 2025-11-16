'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import UserForm from '@/components/forms/UserForm';
import type { User, Company, Site, UserFormData } from '@/lib/types';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [userSites, setUserSites] = useState<Site[]>([]);
  const [allSites, setAllSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [userData, companiesData, sitesData, userSitesData] = await Promise.all([
        api.getUser(userId),
        api.getCompanies(),
        api.getSites(),
        api.getUserSites(userId),
      ]);

      setUser(userData);
      setCompanies(companiesData);
      setAllSites(sitesData);
      setUserSites(userSitesData);
      setLoading(false);
    } catch (err) {
      setError(handleApiError(err));
      setLoading(false);
    }
  };

  const handleUpdateUser = async (data: Partial<UserFormData>) => {
    try {
      setError(null);
      await api.updateUser(userId, {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        pin: data.pin,
        is_active: data.is_active,
      });

      router.push('/admin/users');
    } catch (err) {
      setError(handleApiError(err));
      throw err;
    }
  };

  const handleAssignSite = async (siteId: string) => {
    try {
      setError(null);
      await api.assignUserToSite(userId, siteId);
      loadData();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const handleRemoveSite = async (siteId: string) => {
    try {
      setError(null);
      await api.removeUserFromSite(userId, siteId);
      loadData();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  const availableSites = allSites.filter(
    (site) => !userSites.some((us) => us.id === site.id)
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-600">Loading user...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-danger-50 border border-danger-200 rounded-lg p-6">
        <p className="text-danger-700">User not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit User</h1>
          <p className="text-gray-600">{user.name}</p>
        </div>
        <button
          onClick={() => router.push('/admin/users')}
          className="text-primary-600 hover:text-primary-700 transition"
        >
          ← Back to Users
        </button>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-200 rounded-lg p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Update Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">User Information</h2>
        <UserForm
          companies={companies}
          initialData={{
            name: user.name,
            email: user.email || '',
            phone: user.phone || '',
            company_id: user.company_id,
            role: user.role,
            pin: user.pin || '',
            is_active: user.is_active,
          }}
          onSubmit={handleUpdateUser}
          isEdit
        />
      </div>

      {/* Site Assignments */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Site Assignments</h2>

        {/* Assigned Sites */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Assigned Sites</h3>
          {userSites.length === 0 ? (
            <p className="text-sm text-gray-500">No sites assigned</p>
          ) : (
            <div className="space-y-2">
              {userSites.map((site) => (
                <div
                  key={site.id}
                  className="flex justify-between items-center p-3 border border-gray-200 rounded-md"
                >
                  <div>
                    <p className="font-medium text-gray-900">{site.name}</p>
                    <p className="text-sm text-gray-600">{site.code}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveSite(site.id)}
                    className="text-danger-600 hover:text-danger-900 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Available Sites */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Available Sites</h3>
          {availableSites.length === 0 ? (
            <p className="text-sm text-gray-500">All sites assigned</p>
          ) : (
            <div className="space-y-2">
              {availableSites.map((site) => (
                <div
                  key={site.id}
                  className="flex justify-between items-center p-3 border border-gray-200 rounded-md"
                >
                  <div>
                    <p className="font-medium text-gray-900">{site.name}</p>
                    <p className="text-sm text-gray-600">{site.code}</p>
                  </div>
                  <button
                    onClick={() => handleAssignSite(site.id)}
                    className="text-primary-600 hover:text-primary-900 text-sm"
                  >
                    Assign
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
