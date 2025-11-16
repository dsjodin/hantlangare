'use client';

import React, { useState } from 'react';
import type { AuthSettings, UpdateAuthSettingsDTO } from '@/lib/types';

interface AuthSettingsPanelProps {
  settings: AuthSettings;
  onSave: (data: UpdateAuthSettingsDTO) => Promise<void>;
  loading?: boolean;
}

export default function AuthSettingsPanel({
  settings,
  onSave,
  loading = false,
}: AuthSettingsPanelProps) {
  const [formData, setFormData] = useState<UpdateAuthSettingsDTO>({
    quick_select_enabled: settings.quick_select_enabled,
    pin_enabled: settings.pin_enabled,
    pin_required: settings.pin_required,
    magic_link_enabled: settings.magic_link_enabled,
  });

  const [saving, setSaving] = useState(false);

  const handleToggle = (field: keyof UpdateAuthSettingsDTO) => {
    setFormData((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = () => {
    return (
      formData.quick_select_enabled !== settings.quick_select_enabled ||
      formData.pin_enabled !== settings.pin_enabled ||
      formData.pin_required !== settings.pin_required ||
      formData.magic_link_enabled !== settings.magic_link_enabled
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Authentication Settings</h2>
        <p className="text-sm text-gray-600">
          Configure how workers authenticate at this site
        </p>
      </div>

      {/* Quick Select */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-base font-medium text-gray-900">Quick Select</h3>
            <p className="text-sm text-gray-600 mt-1">
              Workers can select their name from a list without additional authentication
            </p>
          </div>
          <button
            onClick={() => handleToggle('quick_select_enabled')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
              formData.quick_select_enabled ? 'bg-primary-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                formData.quick_select_enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* PIN Authentication */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-base font-medium text-gray-900">PIN Authentication</h3>
            <p className="text-sm text-gray-600 mt-1">
              Workers must enter a PIN to authenticate
            </p>
          </div>
          <button
            onClick={() => handleToggle('pin_enabled')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
              formData.pin_enabled ? 'bg-primary-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                formData.pin_enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {formData.pin_enabled && (
          <div className="ml-4 mt-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.pin_required}
                onChange={() => handleToggle('pin_required')}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">
                Require PIN for all workers (even those without one set)
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Magic Link */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-base font-medium text-gray-900">Magic Link</h3>
            <p className="text-sm text-gray-600 mt-1">
              Workers can request a login link sent to their email or phone
            </p>
          </div>
          <button
            onClick={() => handleToggle('magic_link_enabled')}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
              formData.magic_link_enabled ? 'bg-primary-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                formData.magic_link_enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Warning */}
      {!formData.quick_select_enabled &&
        !formData.pin_enabled &&
        !formData.magic_link_enabled && (
          <div className="bg-warning-50 border border-warning-200 rounded-md p-4">
            <p className="text-sm text-warning-800">
              <strong>Warning:</strong> At least one authentication method should be enabled.
              Workers won't be able to log in if all methods are disabled.
            </p>
          </div>
        )}

      {/* Save Button */}
      <div className="border-t border-gray-200 pt-4">
        <button
          onClick={handleSave}
          disabled={!hasChanges() || saving || loading}
          className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
