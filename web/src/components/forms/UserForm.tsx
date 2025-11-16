'use client';

import React, { useState } from 'react';
import { validateEmail, validatePhone, validatePIN } from '@/lib/utils';
import type { Company, UserFormData } from '@/lib/types';

interface UserFormProps {
  onSubmit: (data: Partial<UserFormData>) => Promise<void>;
  companies: Company[];
  initialData?: Partial<UserFormData>;
  loading?: boolean;
  isEdit?: boolean;
}

export default function UserForm({
  onSubmit,
  companies,
  initialData,
  loading = false,
  isEdit = false,
}: UserFormProps) {
  const [formData, setFormData] = useState<Partial<UserFormData>>({
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    name: initialData?.name || '',
    company_id: initialData?.company_id || '',
    role: initialData?.role || 'worker',
    pin: initialData?.pin || '',
    is_active: initialData?.is_active ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    }

    if (!formData.company_id) {
      newErrors.company_id = 'Company is required';
    }

    if (formData.email && !validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = 'Invalid phone format';
    }

    if (!formData.email && !formData.phone) {
      newErrors.contact = 'Either email or phone is required';
    }

    if (formData.pin && !validatePIN(formData.pin)) {
      newErrors.pin = 'PIN must be 4-6 digits';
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
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
        {errors.name && <p className="mt-1 text-sm text-danger-600">{errors.name}</p>}
      </div>

      {/* Email and Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.email && <p className="mt-1 text-sm text-danger-600">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+1234567890"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {errors.phone && <p className="mt-1 text-sm text-danger-600">{errors.phone}</p>}
        </div>
      </div>
      {errors.contact && (
        <p className="mt-1 text-sm text-danger-600">{errors.contact}</p>
      )}

      {/* Company and Role */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
            Role *
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          >
            <option value="worker">Worker</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* PIN */}
      <div>
        <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-1">
          PIN (4-6 digits, optional)
        </label>
        <input
          type="text"
          id="pin"
          name="pin"
          value={formData.pin}
          onChange={handleChange}
          placeholder="1234"
          maxLength={6}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {errors.pin && <p className="mt-1 text-sm text-danger-600">{errors.pin}</p>}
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
          Active user
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
      </button>
    </form>
  );
}
