import React from 'react';
import { formatDate, formatHours } from '@/lib/utils';
import type { Entry } from '@/lib/types';

interface EntryCardProps {
  entry: Entry;
  onEdit?: (entry: Entry) => void;
  onDelete?: (entry: Entry) => void;
}

export default function EntryCard({ entry, onEdit, onDelete }: EntryCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-gray-900">{entry.user?.name || 'Unknown User'}</h3>
          <p className="text-sm text-gray-600">{entry.site?.name || 'Unknown Site'}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-700">{formatDate(entry.date)}</p>
          <p className="text-lg font-bold text-primary-600">{formatHours(entry.worked_hours)}</p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Time:</span>
          <span className="font-medium">
            {entry.start_time} - {entry.end_time}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Break:</span>
          <span className="font-medium">{entry.break_minutes} min</span>
        </div>
        {entry.task_description && (
          <div>
            <span className="text-gray-600">Task:</span>
            <p className="font-medium mt-1">{entry.task_description}</p>
          </div>
        )}
        {entry.comment && (
          <div>
            <span className="text-gray-600">Comment:</span>
            <p className="text-gray-700 mt-1">{entry.comment}</p>
          </div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="mt-4 pt-4 border-t border-gray-200 flex space-x-2">
          {onEdit && (
            <button
              onClick={() => onEdit(entry)}
              className="flex-1 px-3 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition text-sm font-medium"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(entry)}
              className="flex-1 px-3 py-2 bg-danger-600 text-white rounded-md hover:bg-danger-700 transition text-sm font-medium"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
