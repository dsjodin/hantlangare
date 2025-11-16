'use client';

import React, { useState, useEffect } from 'react';
import { calculateWorkedHours, getTodayDate, getCurrentTime } from '@/lib/utils';
import type { TimeEntryFormData } from '@/lib/types';

interface TimeEntryFormProps {
  onSubmit: (data: TimeEntryFormData) => Promise<void>;
  initialData?: Partial<TimeEntryFormData>;
  loading?: boolean;
}

export default function TimeEntryForm({
  onSubmit,
  initialData,
  loading = false,
}: TimeEntryFormProps) {
  const [formData, setFormData] = useState<TimeEntryFormData>({
    date: initialData?.date || getTodayDate(),
    start_time: initialData?.start_time || '08:00',
    end_time: initialData?.end_time || '16:00',
    break_minutes: initialData?.break_minutes || 30,
    task_description: initialData?.task_description || '',
    comment: initialData?.comment || '',
  });

  const [workedHours, setWorkedHours] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const hours = calculateWorkedHours(
      formData.start_time,
      formData.end_time,
      formData.break_minutes
    );
    setWorkedHours(hours);
  }, [formData.start_time, formData.end_time, formData.break_minutes]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (!formData.start_time) {
      newErrors.start_time = 'Start time is required';
    }

    if (!formData.end_time) {
      newErrors.end_time = 'End time is required';
    }

    if (formData.start_time && formData.end_time) {
      const [startHour, startMinute] = formData.start_time.split(':').map(Number);
      const [endHour, endMinute] = formData.end_time.split(':').map(Number);
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;

      if (endMinutes <= startMinutes) {
        newErrors.end_time = 'End time must be after start time';
      }
    }

    if (formData.break_minutes < 0) {
      newErrors.break_minutes = 'Break minutes cannot be negative';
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
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'break_minutes' ? parseInt(value) || 0 : value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Date */}
      <div>
        <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
          Date
        </label>
        <input
          type="date"
          id="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          required
        />
        {errors.date && <p className="mt-1 text-sm text-danger-600">{errors.date}</p>}
      </div>

      {/* Time inputs in a grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Start Time */}
        <div>
          <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 mb-1">
            Start Time
          </label>
          <input
            type="time"
            id="start_time"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
          {errors.start_time && (
            <p className="mt-1 text-sm text-danger-600">{errors.start_time}</p>
          )}
        </div>

        {/* End Time */}
        <div>
          <label htmlFor="end_time" className="block text-sm font-medium text-gray-700 mb-1">
            End Time
          </label>
          <input
            type="time"
            id="end_time"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
          {errors.end_time && (
            <p className="mt-1 text-sm text-danger-600">{errors.end_time}</p>
          )}
        </div>
      </div>

      {/* Break Minutes */}
      <div>
        <label htmlFor="break_minutes" className="block text-sm font-medium text-gray-700 mb-1">
          Break Duration (minutes)
        </label>
        <input
          type="number"
          id="break_minutes"
          name="break_minutes"
          value={formData.break_minutes}
          onChange={handleChange}
          min="0"
          step="5"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {errors.break_minutes && (
          <p className="mt-1 text-sm text-danger-600">{errors.break_minutes}</p>
        )}
      </div>

      {/* Worked Hours Display */}
      <div className="bg-primary-50 border border-primary-200 rounded-md p-4">
        <p className="text-sm text-gray-700">
          Total Worked Hours:{' '}
          <span className="text-lg font-bold text-primary-600">{workedHours.toFixed(2)}h</span>
        </p>
      </div>

      {/* Task Description */}
      <div>
        <label htmlFor="task_description" className="block text-sm font-medium text-gray-700 mb-1">
          Task Description
        </label>
        <input
          type="text"
          id="task_description"
          name="task_description"
          value={formData.task_description}
          onChange={handleChange}
          placeholder="e.g., Foundation work, Framing, Electrical"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Comment */}
      <div>
        <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
          Comment (optional)
        </label>
        <textarea
          id="comment"
          name="comment"
          value={formData.comment}
          onChange={handleChange}
          rows={3}
          placeholder="Additional notes or comments"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-md hover:bg-primary-700 transition font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Submitting...' : 'Submit Time Entry'}
      </button>
    </form>
  );
}
