// ============================================================================
// BEACH LIST PANEL COMPONENT
// File: src/app/components/BeachListPanel.js
// 
// This component displays a list of all beaches in a left sidebar panel.
// Users can scroll through the list and click a beach to select it.
//
// The panel appears when the user clicks the list toggle button in the header.
// When a beach is clicked, this panel closes and the detail panel opens.
//
// Props:
// - beaches: Array of beach objects to display
// - onBeachSelect: Callback function when a beach is clicked
// - onClose: Callback function to close the panel
// ============================================================================

'use client'

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// ----------------------------------------------------------------------------
// getStatusConfig
// ----------------------------------------------------------------------------
// Returns visual styling based on beach status
// Used for the status indicator dots and badges
// 
// Parameters:
// - status: string ('healthy', 'caution', or 'unsafe')
// 
// Returns: object with color classes
// ----------------------------------------------------------------------------
function getStatusConfig(status) {
  const configs = {
    healthy: {
      dotColor: 'bg-teal-500',      // Color for small indicator dot
      badgeBg: 'bg-teal-500/20',    // Background for status badge
      badgeText: 'text-teal-400',   // Text color for status badge
      icon: '✓'                     // Checkmark icon
    },
    caution: {
      dotColor: 'bg-amber-500',
      badgeBg: 'bg-amber-500/20',
      badgeText: 'text-amber-400',
      icon: '⚠'
    },
    unsafe: {
      dotColor: 'bg-red-500',
      badgeBg: 'bg-red-500/20',
      badgeText: 'text-red-400',
      icon: '✕'
    }
  }
  
  // Return config for given status, default to healthy if unknown
  return configs[status] || configs.healthy
}

// ----------------------------------------------------------------------------
// formatDate
// ----------------------------------------------------------------------------
// Converts ISO date string to short format (e.g., "Jan 22")
// 
// Parameters:
// - dateString: ISO 8601 date string
// 
// Returns: Formatted string or 'N/A' if invalid
// ----------------------------------------------------------------------------
function formatDate(dateString) {
  if (!dateString) return 'N/A'
  
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function BeachListPanel({ beaches, onBeachSelect, onClose }) {
  return (
    // ========================================================================
    // MAIN PANEL CONTAINER
    // ========================================================================
    // 
    // Same positioning as BeachDetailPanel for consistency
    // The panel slides in from the left when opened
    <div className="h-full w-full sm:w-96 bg-slate-800 border-r border-slate-700 overflow-hidden shadow-2xl animate-slideIn flex flex-col">
      
      {/* ==================================================================== */}
      {/* HEADER */}
      {/* ==================================================================== */}
      {/* 
        Fixed header with title and close button
        Uses flex-shrink-0 to prevent header from shrinking when list is long
      */}
      <div className="flex-shrink-0 p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          {/* Title and beach count */}
          <div>
            <h2 className="text-lg font-bold text-white">
              Beaches
            </h2>
            <p className="text-sm text-slate-400">
              {/* Display count of beaches in the list */}
              {beaches.length} locations
            </p>
          </div>
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-400 hover:text-white transition-colors"
            aria-label="Close panel"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* BEACH LIST */}
      {/* ==================================================================== */}
      {/* 
        Scrollable list container
        flex-1 makes it take remaining space
        overflow-y-auto enables vertical scrolling
      */}
      <div className="flex-1 overflow-y-auto">
        
        {/* EMPTY STATE */}
        {/* Show when no beaches match the current filters */}
        {beaches.length === 0 && (
          <div className="p-8 text-center">
            {/* Search icon */}
            <div className="text-4xl mb-3 opacity-50">🔍</div>
            <h3 className="text-lg font-semibold text-white mb-1">
              No beaches found
            </h3>
            <p className="text-sm text-slate-400">
              Try adjusting your search or filters
            </p>
          </div>
        )}
        
        {/* BEACH LIST ITEMS */}
        {beaches.map((beach) => {
          // Get styling configuration for this beach's status
          const statusConfig = getStatusConfig(beach.status)
          
          return (
            // ------------------------------------------------------------
            // INDIVIDUAL BEACH CARD
            // ------------------------------------------------------------
            // Each beach is rendered as a clickable card
            <div
              key={beach.id}
              onClick={() => onBeachSelect(beach)}
              className="p-4 border-b border-slate-700/50 hover:bg-slate-700/50 cursor-pointer transition-colors group"
            >
              {/* Top row: Name and status indicator */}
              <div className="flex items-start justify-between gap-3">
                {/* Beach name and region */}
                <div className="flex-1 min-w-0">
                  {/* 
                    Beach name
                    truncate: Adds ellipsis if text is too long
                    group-hover: Changes color when parent is hovered
                  */}
                  <h3 className="font-semibold text-white truncate group-hover:text-teal-400 transition-colors">
                    {beach.site}
                  </h3>
                  {/* Region and code subtitle */}
                  <p className="text-sm text-slate-400 truncate">
                    {beach.region} &bull; {beach.code}
                  </p>
                </div>
                
                {/* 
                  Status indicator circle
                  Shows checkmark/warning/X icon with colored background
                */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full ${statusConfig.badgeBg} flex items-center justify-center ${statusConfig.badgeText}`}>
                  {statusConfig.icon}
                </div>
              </div>
              
              {/* Bottom row: Stats */}
              <div className="flex items-center gap-4 mt-3">
                {/* Enterococci count */}
                <div className="flex items-center gap-2">
                  {/* Small colored dot indicating status */}
                  <div className={`w-2 h-2 rounded-full ${statusConfig.dotColor}`}></div>
                  <span className="text-sm text-slate-300">
                    {/* Display the bacteria count with unit */}
                    {beach.enterococciCount} <span className="text-slate-500">CFU</span>
                  </span>
                </div>
                
                {/* Compliance percentage */}
                <div className="text-sm text-slate-400">
                  {beach.percentageCompliance}% compliance
                </div>
                
                {/* Last sample date - pushed to right with ml-auto */}
                <div className="text-sm text-slate-500 ml-auto">
                  {formatDate(beach.mostRecentSample)}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ==================================================================== */}
      {/* FOOTER LEGEND */}
      {/* ==================================================================== */}
      {/* 
        Fixed footer showing status legend
        Helps users understand the color coding
      */}
      <div className="flex-shrink-0 p-4 border-t border-slate-700 bg-slate-800/80 backdrop-blur-sm">
        <div className="flex items-center justify-center gap-6">
          {/* Healthy indicator */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-teal-500"></div>
            <span className="text-xs text-slate-400">Healthy</span>
          </div>
          {/* Caution indicator */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-xs text-slate-400">Caution</span>
          </div>
          {/* Unsafe indicator */}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-xs text-slate-400">Unsafe</span>
          </div>
        </div>
      </div>
    </div>
  )
}