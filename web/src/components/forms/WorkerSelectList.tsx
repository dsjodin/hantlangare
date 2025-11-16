'use client';

import React, { useState } from 'react';
import type { User } from '@/lib/types';

interface WorkerSelectListProps {
  workers: User[];
  onSelect: (user: User) => void;
  loading?: boolean;
}

export default function WorkerSelectList({
  workers,
  onSelect,
  loading = false,
}: WorkerSelectListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredWorkers = workers.filter((worker) =>
    worker.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div>
        <input
          type="text"
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Worker List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Loading workers...</p>
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'No workers found matching your search' : 'No workers available'}
          </div>
        ) : (
          filteredWorkers.map((worker) => (
            <button
              key={worker.id}
              onClick={() => onSelect(worker)}
              className="w-full text-left px-4 py-3 border border-gray-300 rounded-md hover:bg-primary-50 hover:border-primary-500 transition focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <p className="font-medium text-gray-900">{worker.name}</p>
              {worker.email && (
                <p className="text-sm text-gray-600">{worker.email}</p>
              )}
              {worker.phone && (
                <p className="text-sm text-gray-600">{worker.phone}</p>
              )}
            </button>
          ))
        )}
      </div>

      <p className="text-sm text-gray-600 text-center">
        Select your name from the list above
      </p>
    </div>
  );
}
