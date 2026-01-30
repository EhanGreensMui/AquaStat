'use client'
// panel
import { useState } from 'react'

export default function FilterPanel({ onFilterChange, beachCount }) {
  const [filters, setFilters] = useState({
    status: [],
    region: [],
  })
  
  const statusOptions = [
    { value: 'healthy', label: 'Healthy', color: 'bg-green-500' },
    { value: 'caution', label: 'Caution', color: 'bg-yellow-500' },
    { value: 'unsafe', label: 'Unsafe', color: 'bg-red-500' },
  ]
  
  const regionOptions = [
    { value: 'False Bay', label: 'False Bay' },
    { value: 'Atlantic', label: 'Atlantic Coast' },
  ]
  
  const handleStatusChange = (status) => {
    const newStatus = filters.status.includes(status)
      ? filters.status.filter(s => s !== status)
      : [...filters.status, status]
    
    const newFilters = { ...filters, status: newStatus }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }
  
  const handleRegionChange = (region) => {
    const newRegion = filters.region.includes(region)
      ? filters.region.filter(r => r !== region)
      : [...filters.region, region]
    
    const newFilters = { ...filters, region: newRegion }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }
  
  const clearFilters = () => {
    const newFilters = { status: [], region: [] }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }
  
  const hasActiveFilters = filters.status.length > 0 || filters.region.length > 0
  
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Filter Results</h2>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear All
          </button>
        )}
      </div>
      
      {/* Results Count */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
        <p className="text-sm text-gray-600">Showing</p>
        <p className="text-2xl font-bold text-blue-600">{beachCount}</p>
        <p className="text-sm text-gray-600">beaches</p>
      </div>
      
      {/* Status Filter */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
          Water Quality
        </h3>
        <div className="space-y-2">
          {statusOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <input
                type="checkbox"
                checked={filters.status.includes(option.value)}
                onChange={() => handleStatusChange(option.value)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className={`w-3 h-3 rounded-full ${option.color} ml-3 mr-2`} />
              <span className="text-gray-700 font-medium group-hover:text-gray-900">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>
      
      {/* Region Filter */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
          Region
        </h3>
        <div className="space-y-2">
          {regionOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors group"
            >
              <input
                type="checkbox"
                checked={filters.region.includes(option.value)}
                onChange={() => handleRegionChange(option.value)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-3 text-gray-700 font-medium group-hover:text-gray-900">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>
      
      {/* Info Section */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="text-xs text-gray-500 space-y-2">
          <p className="font-semibold text-gray-700">Water Quality Levels:</p>
          <p><span className="font-medium">Healthy:</span> Safe for swimming</p>
          <p><span className="font-medium">Caution:</span> Monitor conditions</p>
          <p><span className="font-medium">Unsafe:</span> Avoid contact</p>
        </div>
      </div>
    </div>
  )
}