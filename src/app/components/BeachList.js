'use client'
// beachlist
export default function BeachList({ beaches, onBeachSelect, selectedBeach }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'caution':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'unsafe':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy':
        return '✓'
      case 'caution':
        return '⚠'
      case 'unsafe':
        return '✕'
      default:
        return '?'
    }
  }
  
  if (beaches.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No beaches found
        </h3>
        <p className="text-gray-500">
          Try adjusting your search or filters
        </p>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      {beaches.map((beach) => (
        <div
          key={beach.id}
          onClick={() => onBeachSelect(beach)}
          className={`
            card cursor-pointer hover-lift
            ${selectedBeach?.id === beach.id ? 'ring-2 ring-blue-500' : ''}
          `}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800 mb-1">
                {beach.site}
              </h3>
              <p className="text-sm text-gray-500">
                {beach.region} • Code: {beach.code}
              </p>
            </div>
            
            <div className={`
              flex items-center justify-center
              w-12 h-12 rounded-full text-2xl
              ${getStatusColor(beach.status)}
            `}>
              {getStatusIcon(beach.status)}
            </div>
          </div>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Enterococci</p>
              <p className="text-lg font-bold text-gray-800">
                {beach.enterococciCount}
              </p>
              <p className="text-xs text-gray-500">CFU/100mL</p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Compliance</p>
              <p className="text-lg font-bold text-gray-800">
                {beach.percentageCompliance}%
              </p>
              <p className="text-xs text-gray-500">5-year</p>
            </div>
          </div>
          
          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
              Summer: {beach.summer2025Category}
            </span>
            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
              365-day: {beach['365dayCategory']}
            </span>
          </div>
          
          {/* Last Sample */}
          <div className="flex items-center justify-between text-sm pt-3 border-t border-gray-100">
            <span className="text-gray-500">Last Sample:</span>
            <span className="font-medium text-gray-700">
              {new Date(beach.mostRecentSample).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>
          
          {/* View on Map Button */}
          <button
            className="mt-3 w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            View on Map
          </button>
        </div>
      ))}
    </div>
  )
}