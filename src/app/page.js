// ============================================================================
// MAIN PAGE COMPONENT - SafeSwim-Inspired Layout
// File: src/app/page.js
// 
// This is the main entry point for the application. It implements a two-panel
// layout similar to SafeSwim Auckland:
// - Left panel: Beach details, water quality status, and weather forecast
// - Right panel: Full-width interactive map
//
// The design philosophy is "map-first" - the map dominates the screen while
// the detail panel slides in when a beach is selected.
// ============================================================================

'use client'

// ----------------------------------------------------------------------------
// IMPORTS
// ----------------------------------------------------------------------------

// useState: Manages component state (selected beach, filters, etc.)
// useEffect: Handles side effects like data fetching and filtering
import { useState, useEffect } from 'react'

// dynamic: Next.js function for dynamic imports with SSR disabled
// We use this for Leaflet because it requires the window object
// which doesn't exist during server-side rendering
import dynamic from 'next/dynamic'

// Child components for the UI
import SearchBar from './components/SearchBar'
import BeachDetailPanel from './components/BeachDetailPanel'
import BeachListPanel from './components/BeachListPanel'

// ----------------------------------------------------------------------------
// DYNAMIC MAP IMPORT
// ----------------------------------------------------------------------------

// The Map component uses Leaflet which requires browser APIs (window, document)
// Setting ssr: false tells Next.js to only render this component on the client
// The loading prop shows a placeholder while the map loads
const Map = dynamic(() => import('./components/Map'), {
  ssr: false, // Disable server-side rendering for this component
  loading: () => (
    // This JSX renders while the Map component is being loaded
    <div className="w-full h-full flex items-center justify-center bg-slate-100">
      <div className="text-center">
        {/* Animated spinner defined in globals.css */}
        <div className="spinner mx-auto mb-4"></div>
        <p className="text-slate-600 font-medium">Loading map...</p>
      </div>
    </div>
  ),
})

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function Home() {
  // --------------------------------------------------------------------------
  // STATE MANAGEMENT
  // --------------------------------------------------------------------------
  
  // beaches: The complete list of all beaches from the API
  // This never changes after initial load (except on refresh)
  const [beaches, setBeaches] = useState([])
  
  // filteredBeaches: A subset of beaches based on search and filter criteria
  // This is what gets displayed on the map and in lists
  const [filteredBeaches, setFilteredBeaches] = useState([])
  
  // selectedBeach: The currently selected beach object (or null if none)
  // When set, the detail panel shows information about this beach
  const [selectedBeach, setSelectedBeach] = useState(null)
  
  // searchQuery: The current text in the search input
  // Used to filter beaches by name, code, or region
  const [searchQuery, setSearchQuery] = useState('')
  
  // filters: Object containing active filter selections
  // status: array of status values like ['healthy', 'caution']
  // region: array of region values like ['False Bay', 'Atlantic']
  const [filters, setFilters] = useState({ status: [], region: [] })
  
  // showBeachList: Controls visibility of the beach list panel
  // Set to true by default so users can see the list on first load
  const [showBeachList, setShowBeachList] = useState(true)
  
  // isLoading: True while fetching data from the API
  // Used to show loading spinner
  const [isLoading, setIsLoading] = useState(true)
  
  // error: Contains error message if data fetch fails
  // Used to show error state to user
  const [error, setError] = useState(null)

  // --------------------------------------------------------------------------
  // DATA FETCHING
  // --------------------------------------------------------------------------
  
  // useEffect with empty dependency array [] runs once when component mounts
  // This is where we fetch the initial beach data from our API
  useEffect(() => {
    async function loadBeaches() {
      try {
        // Log to browser console for debugging
        console.log('Loading beaches from MongoDB...')
        
        // Set loading state to show spinner
        setIsLoading(true)
        
        // fetch() makes an HTTP GET request to our API endpoint
        // This endpoint is defined in src/app/api/beaches/route.js
        const response = await fetch('/api/beaches')
        
        // Check if the response was successful (status 200-299)
        // If not, throw an error to be caught below
        if (!response.ok) {
          throw new Error(`Failed to load data: ${response.status}`)
        }
        
        // Parse the JSON response body into a JavaScript object
        const data = await response.json()
        
        console.log(`Loaded ${data.length} beaches`)
        
        // Update state with the fetched data
        // Both beaches (full list) and filteredBeaches (display list) start the same
        setBeaches(data)
        setFilteredBeaches(data)
        
      } catch (err) {
        // If anything fails, log the error and show it to the user
        console.error('Error loading beaches:', err)
        setError('Could not load beach data. Please refresh the page.')
      } finally {
        // finally block runs whether try succeeded or failed
        // Always turn off loading state when done
        setIsLoading(false)
      }
    }
    
    // Call the async function we defined above
    loadBeaches()
  }, []) // Empty array means this effect runs only once on mount

  // --------------------------------------------------------------------------
  // FILTERING LOGIC
  // --------------------------------------------------------------------------
  
  // This useEffect runs whenever searchQuery, filters, or beaches changes
  // It applies all active filters to create the filteredBeaches list
  useEffect(() => {
    // Start with all beaches
    let result = beaches
    
    // SEARCH FILTER
    // If there's text in the search box, filter beaches that match
    if (searchQuery) {
      result = result.filter(beach =>
        // Check if the beach name contains the search query (case-insensitive)
        beach.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
        // Also check the beach code (like "CS35")
        beach.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        // Also check the region name
        beach.region.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    // STATUS FILTER
    // If any status checkboxes are selected, only show those statuses
    if (filters.status.length > 0) {
      result = result.filter(beach => filters.status.includes(beach.status))
    }
    
    // REGION FILTER
    // If any region checkboxes are selected, only show those regions
    if (filters.region.length > 0) {
      result = result.filter(beach => filters.region.includes(beach.region))
    }
    
    // Update the filtered beaches state with our results
    setFilteredBeaches(result)
  }, [searchQuery, filters, beaches]) // Re-run when any of these change

  // --------------------------------------------------------------------------
  // EVENT HANDLERS
  // --------------------------------------------------------------------------
  
  // Called when user types in the search box
  // The SearchBar component calls this with the current input value
  const handleSearch = (query) => {
    setSearchQuery(query)
  }
  
  // Called when user toggles a filter checkbox
  // newFilters is the complete new filters object from FilterPanel
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }
  
  // Called when user clicks a beach in the list
  // Sets the selected beach which opens the detail panel
  const handleBeachSelect = (beach) => {
    setSelectedBeach(beach)
    // On mobile, hide the beach list when a beach is selected
    // window.innerWidth < 1024 means screen is smaller than 'lg' breakpoint
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setShowBeachList(false)
    }
  }
  
  // Called when user clicks a marker on the map
  // Same behavior as selecting from the list
  const handleMarkerClick = (beach) => {
    console.log('Marker clicked:', beach.site)
    setSelectedBeach(beach)
  }
  
  // Called when user clicks the X button on the detail panel
  // Closes the panel by clearing the selected beach
  const handleCloseDetail = () => {
    setSelectedBeach(null)
  }

  // --------------------------------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------------------------------
  
  // Show a full-screen loading spinner while data is being fetched
  if (isLoading) {
    return (
      // Full viewport height with centered content
      // bg-slate-900: Dark background matching our theme
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          {/* spinner class is defined in globals.css */}
          <div className="spinner-light mx-auto mb-4"></div>
          <p className="text-xl text-slate-300">Loading beach data...</p>
        </div>
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------------------------------
  
  // Show error message if data fetching failed
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center max-w-md p-8 bg-slate-800 rounded-2xl border border-slate-700">
          {/* Large warning icon */}
          <div className="text-6xl mb-4 text-red-400">!</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
          <p className="text-slate-400 mb-6">{error}</p>
          {/* Reload button - window.location.reload() refreshes the page */}
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-white rounded-lg font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // MAIN RENDER
  // --------------------------------------------------------------------------
  
  return (
    // Main container: full viewport height, flex column layout
    // overflow-hidden prevents any scrolling on the main container
    <div className="h-screen flex flex-col overflow-hidden bg-slate-900">
      
      {/* ================================================================== */}
      {/* HEADER BAR */}
      {/* ================================================================== */}
      {/* 
        The header contains:
        - Logo and app name (left)
        - Search bar (center)
        - Navigation controls (right)
        
        z-50: High z-index ensures header stays above map and panels
        border-b: Bottom border for visual separation
      */}
      <header className="bg-slate-900 border-b border-slate-700 px-4 py-3 z-50">
        <div className="flex items-center justify-between gap-4">
          
          {/* LEFT: Logo and Brand Name */}
          <div className="flex items-center gap-3">
            {/* 
              Logo circle with gradient background
              The "SW" initials are centered inside
            */}
            <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-teal-500/20">
              SW
            </div>
            {/* 
              Brand name - hidden on very small screens (hidden sm:block)
              This keeps mobile UI clean while showing brand on larger screens
            */}
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-white">
                Seawater Check
              </h1>
              <p className="text-xs text-slate-400">
                Cape Town Coastal Water Quality
              </p>
            </div>
          </div>
          
          {/* CENTER: Search Bar */}
          {/* 
            flex-1: Takes up remaining space between logo and buttons
            max-w-md: Limits width so it doesn't get too wide on large screens
          */}
          <div className="flex-1 max-w-md">
            <SearchBar onSearch={handleSearch} />
          </div>
          
          {/* RIGHT: Navigation Buttons */}
          <div className="flex items-center gap-2">
            {/* 
              Beach List Toggle Button
              This button shows/hides the beach list panel
              The icon changes based on showBeachList state
            */}
            <button
              onClick={() => setShowBeachList(!showBeachList)}
              className={`
                p-2 rounded-lg transition-colors
                ${showBeachList 
                  ? 'bg-teal-500 text-white' 
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'}
              `}
              title="Beach List"
            >
              {/* SVG icon for list view */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
            
            {/* 
              Filter Toggle Button (placeholder for future filter panel)
              Currently just shows the filter icon
            */}
            <button
              className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              title="Filters"
            >
              {/* SVG icon for filter/funnel */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* MAIN CONTENT AREA */}
      {/* ================================================================== */}
      {/* 
        This is the main content area below the header.
        It uses flexbox to arrange the panels side by side.
        
        flex-1: Takes up all remaining vertical space
        relative: Creates positioning context for absolute children
        overflow-hidden: Prevents scrollbars on the container
      */}
      <main className="flex-1 relative overflow-hidden">
        
        {/* ---------------------------------------------------------------- */}
        {/* LEFT PANEL: Beach Detail or Beach List */}
        {/* ---------------------------------------------------------------- */}
        {/* 
          The left panel shows either:
          1. Beach details (when a beach is selected)
          2. Beach list (when showBeachList is true and no beach selected)
          3. Nothing (when showBeachList is false and no beach selected)
          
          On desktop (lg:), this panel is always visible when content exists
          On mobile, it slides over the map
        */}
        
        {/* BEACH DETAIL PANEL - Shows when a beach is selected */}
        {selectedBeach && (
          <div className="absolute left-0 top-0 bottom-0 z-100">
            <BeachDetailPanel
              beach={selectedBeach}
              onClose={handleCloseDetail}
            />
          </div>
        )}
        
        {/* BEACH LIST PANEL - Shows when toggled on and no beach selected */}
        {showBeachList && !selectedBeach && (
          <div className="absolute left-0 top-0 bottom-0 z-100">
            <BeachListPanel
              beaches={filteredBeaches}
              onBeachSelect={handleBeachSelect}
              onClose={() => setShowBeachList(false)}
            />
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* MAP CONTAINER */}
        {/* ---------------------------------------------------------------- */}
        {/* 
          The map takes up the full content area.
          When panels are open, they overlay the map (not push it).
          
          absolute inset-0: Positions map to fill the entire parent
        */}
        <div className="absolute inset-0 z-0">
          <Map
            beaches={filteredBeaches}
            selectedBeach={selectedBeach}
            onMarkerClick={handleMarkerClick}
          />
        </div>
        
        {/* ---------------------------------------------------------------- */}
        {/* BEACH COUNT INDICATOR */}
        {/* ---------------------------------------------------------------- */}
        {/* 
          Small pill showing how many beaches are currently visible
          Positioned in bottom-right corner of the map
          
          Only shows when no panels are open (to avoid overlap)
        */}
        {!selectedBeach && !showBeachList && (
          <div className="absolute bottom-6 right-6 z-20">
            <div className="bg-slate-800/90 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium border border-slate-700 shadow-lg">
              {filteredBeaches.length} beaches
            </div>
          </div>
        )}
        
      </main>
    </div>
  )
}