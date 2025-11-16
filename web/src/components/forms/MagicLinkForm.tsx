'use client';

import React, { useState } from 'react';
import { validateEmail, validatePhone } from '@/lib/utils';

interface MagicLinkFormProps {
  onSubmit: (email?: string, phone?: string) => Promise<void>;
  loading?: boolean;
}

export default function MagicLinkForm({ onSubmit, loading = false }: MagicLinkFormProps) {
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (method === 'email') {
      if (!email) {
        newErrors.email = 'Email is required';
      } else if (!validateEmail(email)) {
        newErrors.email = 'Invalid email format';
      }
    } else {
      if (!phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!validatePhone(phone)) {
        newErrors.phone = 'Invalid phone number format';
      }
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
      if (method === 'email') {
        await onSubmit(email, undefined);
      } else {
        await onSubmit(undefined, phone);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Method Toggle */}
      <div className="flex space-x-2 bg-gray-100 p-1 rounded-md">
        <button
          type="button"
          onClick={() => setMethod('email')}
          className={`flex-1 py-2 rounded-md font-medium transition ${
            method === 'email'
              ? 'bg-white text-primary-600 shadow'
              : 'text-gray-600'
          }`}
        >
          Email
        </button>
        <button
          type="button"
          onClick={() => setMethod('phone')}
          className={`flex-1 py-2 rounded-md font-medium transition ${
            method === 'phone'
              ? 'bg-white text-primary-600 shadow'
              : 'text-gray-600'
          }`}
        >
          Phone
        </button>
      </div>

      {/* Email Input */}
      {method === 'email' && (
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
          {errors.email && (
            <p className="mt-1 text-sm text-danger-600">{errors.email}</p>
          )}
        </div>
      )}

      {/* Phone Input */}
      {method === 'phone' && (
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1234567890"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-danger-600">{errors.phone}</p>
          )}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Sending...' : 'Send Magic Link'}
      </button>

      <p className="text-sm text-gray-600 text-center">
        We'll send you a link to sign in without a password
      </p>
    </form>
  );
}
