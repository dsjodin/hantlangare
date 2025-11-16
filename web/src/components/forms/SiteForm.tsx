'use client';

import React, { useState } from 'react';
import { generateSiteCode } from '@/lib/utils';
import type { Company, SiteFormData } from '@/lib/types';

interface SiteFormProps {
  onSubmit: (data: Partial<SiteFormData>) => Promise<void>;
  companies: Company[];
  initialData?: Partial<SiteFormData>;
  loading?: boolean;
  isEdit?: boolean;
}

export default function SiteForm({
  onSubmit,
  companies,
  initialData,
  loading = false,
  isEdit = false,
}: SiteFormProps) {
  const [formData, setFormData] = useState<Partial<SiteFormData>>({
    code: initialData?.code || '',
    name: initialData?.name || '',
    company_id: initialData?.company_id || '',
    address: initialData?.address || '',
    is_active: initialData?.is_active ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.code) {
      newErrors.code = 'Site code is required';
    } else if (formData.code.length < 4) {
      newErrors.code = 'Site code must be at least 4 characters';
    }

    if (!formData.name) {
      newErrors.name = 'Site name is required';
    }

    if (!formData.company_id) {
      newErrors.company_id = 'Company is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleGenerateCode = () => {
    setFormData((prev) => ({
      ...prev,
      code: generateSiteCode(),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Site Code */}
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
          Site Code *
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="ABC123"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent uppercase"
            required
            disabled={isEdit}
          />
          {!isEdit && (
            <button
              type="button"
              onClick={handleGenerateCode}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition font-medium"
            >
              Generate
            </button>
          )}
        </div>
        {errors.code && <p className="mt-1 text-sm text-danger-600">{errors.code}</p>}
        {isEdit && (
          <p className="mt-1 text-sm text-gray-500">Site code cannot be changed</p>
        )}
      </div>

      {/* Site Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Site Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Downtown Construction Project"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
        {errors.name && <p className="mt-1 text-sm text-danger-600">{errors.name}</p>}
      </div>

      {/* Company */}
      <div>
        <label htmlFor="company_id" className="block text-sm font-medium text-gray-700 mb-1">
          Company *
        </label>
        <select
          id="company_id"
          name="company_id"
          value={formData.company_id}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        >
          <option value="">Select a company</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        {errors.company_id && (
          <p className="mt-1 text-sm text-danger-600">{errors.company_id}</p>
        )}
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
          Address (optional)
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          placeholder="123 Main St, City, State ZIP"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Active Status */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="is_active"
          name="is_active"
          checked={formData.is_active}
          onChange={handleChange}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
          Active site
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving...' : isEdit ? 'Update Site' : 'Create Site'}
      </button>
    </form>
  );
}
