'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { handleApiError } from '@/lib/utils';
import MagicLinkForm from '@/components/forms/MagicLinkForm';

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMagicLinkSubmit = async (email?: string, phone?: string) => {
    try {
      setError(null);
      await api.requestMagicLink({
        email,
        phone,
        site_code: '', // No site code for general auth
      });
      setMagicLinkSent(true);
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
          Sign In
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Access your Tidlogg account
        </p>

        {error && (
          <div className="bg-danger-50 border border-danger-200 rounded-lg p-4 mb-6">
            <p className="text-danger-700">{error}</p>
          </div>
        )}

        {magicLinkSent ? (
          <div className="space-y-6">
            <div className="bg-success-50 border border-success-200 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">📧</div>
              <h2 className="text-xl font-bold text-success-900 mb-2">
                Magic Link Sent!
              </h2>
              <p className="text-success-700">
                Check your email or phone for a sign-in link.
              </p>
            </div>

            <button
              onClick={() => {
                setMagicLinkSent(false);
                setError(null);
              }}
              className="w-full text-primary-600 hover:text-primary-700 transition text-sm"
            >
              Send another link
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <MagicLinkForm onSubmit={handleMagicLinkSubmit} />

            <div className="border-t border-gray-200 pt-6">
              <p className="text-sm text-gray-600 text-center">
                Scanning a site QR code?
              </p>
              <p className="text-xs text-gray-500 text-center mt-2">
                Use your phone camera to scan the QR code at your work site for quick
                access
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{' '}
          <a href="#" className="text-primary-600 hover:text-primary-700">
            Contact your administrator
          </a>
        </p>
      </div>
    </div>
  );
}
