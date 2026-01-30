// ============================================================================
// BEACH DETAIL PANEL COMPONENT
// File: src/app/components/BeachDetailPanel.js
// 
// This component displays detailed information about a selected beach.
// It appears as a left sidebar panel that slides in when a beach is selected.
//
// The design is inspired by SafeSwim Auckland and includes:
// - Beach name and status header
// - Water quality status card with icon
// - Weather forecast section with hourly breakdown
// - Historical sample data
//
// Props:
// - beach: The beach object containing all data to display
// - onClose: Callback function to close the panel
// ============================================================================

'use client'

// ----------------------------------------------------------------------------
// IMPORTS
// ----------------------------------------------------------------------------

// useState: For managing local component state (like weather loading)
// useEffect: For fetching weather data when beach changes
import { useState, useEffect } from 'react'

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// ----------------------------------------------------------------------------
// getStatusConfig
// ----------------------------------------------------------------------------
// Returns styling and text configuration based on water quality status
// 
// Parameters:
// - status: string ('healthy', 'caution', or 'unsafe')
// 
// Returns: object with bgColor, textColor, icon, and label
// ----------------------------------------------------------------------------
function getStatusConfig(status) {
  // Object mapping status values to their visual configuration
  const configs = {
    healthy: {
      bgColor: 'bg-teal-500',           // Teal background for healthy
      textColor: 'text-teal-500',       // Teal text for labels
      lightBg: 'bg-teal-500/10',        // Light teal for card backgrounds
      borderColor: 'border-teal-500/30', // Border with transparency
      icon: '✓',                         // Checkmark icon
      label: 'Good water quality'        // Human-readable status text
    },
    caution: {
      bgColor: 'bg-amber-500',
      textColor: 'text-amber-500',
      lightBg: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      icon: '⚠',
      label: 'Use caution'
    },
    unsafe: {
      bgColor: 'bg-red-500',
      textColor: 'text-red-500',
      lightBg: 'bg-red-500/10',
      borderColor: 'border-red-500/30',
      icon: '✕',
      label: 'Not recommended for swimming'
    }
  }
  
  // Return the config for the given status, or healthy as default
  // The || operator provides a fallback if status doesn't match any key
  return configs[status] || configs.healthy
}

// ----------------------------------------------------------------------------
// getRiskLevel
// ----------------------------------------------------------------------------
// Converts enterococci bacteria count to a risk level
// 
// Enterococci is an indicator bacteria used to assess water quality.
// Higher counts indicate higher risk of illness from swimming.
//
// Thresholds are based on WHO/EPA recreational water quality guidelines:
// - Low risk: 0-40 CFU/100mL (safe for swimming)
// - Medium risk: 41-200 CFU/100mL (may cause illness in sensitive individuals)
// - High risk: >200 CFU/100mL (significant risk of illness)
//
// Parameters:
// - count: number (enterococci CFU per 100mL)
// 
// Returns: string ('low', 'medium', or 'high')
// ----------------------------------------------------------------------------
function getRiskLevel(count) {
  if (count <= 40) return 'low'
  if (count <= 200) return 'medium'
  return 'high'
}

// ----------------------------------------------------------------------------
// formatDate
// ----------------------------------------------------------------------------
// Converts an ISO date string to a human-readable format
// 
// Parameters:
// - dateString: ISO 8601 date string (e.g., "2026-01-22T00:00:00")
// 
// Returns: Formatted string (e.g., "Jan 22, 2026")
// ----------------------------------------------------------------------------
function formatDate(dateString) {
  // Handle null or undefined dates
  if (!dateString) return 'N/A'
  
  // Create a Date object from the string
  const date = new Date(dateString)
  
  // Use toLocaleDateString with options for formatting
  // 'en-US' locale gives us "Jan 22, 2026" format
  return date.toLocaleDateString('en-US', {
    month: 'short',  // "Jan" instead of "January"
    day: 'numeric',  // "22" instead of "22nd"
    year: 'numeric'  // "2026"
  })
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function BeachDetailPanel({ beach, onClose }) {
  // --------------------------------------------------------------------------
  // STATE
  // --------------------------------------------------------------------------
  
  // Weather data fetched from Open-Meteo API
  // null while loading, object with hourly forecast when loaded
  const [weather, setWeather] = useState(null)
  
  // Loading state for weather API call
  const [weatherLoading, setWeatherLoading] = useState(true)
  
  // Error state if weather fetch fails
  const [weatherError, setWeatherError] = useState(null)

  // --------------------------------------------------------------------------
  // WEATHER DATA FETCHING
  // --------------------------------------------------------------------------
  
  // Fetch weather data whenever the selected beach changes
  useEffect(() => {
    // Async function to fetch weather from Open-Meteo API
    async function fetchWeather() {
      // Reset states when starting a new fetch
      setWeatherLoading(true)
      setWeatherError(null)
      
      try {
        // Construct the API URL with the beach's coordinates
        // Open-Meteo is a free weather API that doesn't require an API key
        // 
        // Parameters explained:
        // - latitude, longitude: The beach's coordinates
        // - hourly: Which hourly variables we want
        //   - temperature_2m: Air temperature at 2 meters height
        //   - weathercode: WMO weather code (sunny, cloudy, rain, etc.)
        //   - windspeed_10m: Wind speed at 10 meters height
        //   - winddirection_10m: Wind direction in degrees
        // - forecast_days: Number of days to forecast (1 = today only)
        // - timezone: Use automatic timezone detection
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${beach.lat}&longitude=${beach.lng}&hourly=temperature_2m,weathercode,windspeed_10m,winddirection_10m&forecast_days=1&timezone=auto`
        
        // Fetch weather data
        const weatherResponse = await fetch(weatherUrl)
        
        // Check for successful response
        if (!weatherResponse.ok) {
          throw new Error('Weather fetch failed')
        }
        
        // Parse JSON response
        const weatherData = await weatherResponse.json()
        
        // Now fetch marine data (sea surface temperature)
        // The Marine API provides ocean-specific data
        const marineUrl = `https://api.open-meteo.com/v1/marine?latitude=${beach.lat}&longitude=${beach.lng}&hourly=sea_surface_temperature&forecast_days=1&timezone=auto`
        
        // Fetch marine data
        const marineResponse = await fetch(marineUrl)
        
        // Variable to hold sea temperature (null if unavailable)
        let seaTemp = null
        
        // If marine data is available, extract current sea temperature
        if (marineResponse.ok) {
          const marineData = await marineResponse.json()
          // Get the current hour's index to find current sea temp
          const currentHour = new Date().getHours()
          // The hourly array contains values for each hour starting at midnight
          if (marineData.hourly && marineData.hourly.sea_surface_temperature) {
            seaTemp = marineData.hourly.sea_surface_temperature[currentHour]
          }
        }
        
        // Combine weather and marine data into a single state object
        setWeather({
          ...weatherData,  // Spread all weather data
          seaTemp: seaTemp // Add sea temperature
        })
        
      } catch (err) {
        // Log error for debugging
        console.error('Error fetching weather:', err)
        // Set user-friendly error message
        setWeatherError('Could not load weather data')
      } finally {
        // Always turn off loading state when done
        setWeatherLoading(false)
      }
    }
    
    // Only fetch if beach has coordinates
    // beach.lat and beach.lng should exist in the beach object
    if (beach && beach.lat && beach.lng) {
      fetchWeather()
    }
  }, [beach]) // Re-run when beach changes

  // --------------------------------------------------------------------------
  // DERIVED VALUES
  // --------------------------------------------------------------------------
  
  // Get the styling configuration for this beach's status
  const statusConfig = getStatusConfig(beach.status)
  
  // Get the risk level based on enterococci count
  const riskLevel = getRiskLevel(beach.enterococciCount)

  // --------------------------------------------------------------------------
  // HELPER: Get Weather Icon
  // --------------------------------------------------------------------------
  // Converts WMO weather code to an emoji icon
  // WMO codes are standardized weather condition codes
  // Full list: https://open-meteo.com/en/docs#weathervariables
  const getWeatherIcon = (code) => {
    // Group codes by weather type and return appropriate emoji
    if (code === 0) return '☀️'           // Clear sky
    if (code <= 3) return '⛅'            // Partly cloudy (1-3)
    if (code <= 49) return '☁️'          // Foggy conditions (45-48)
    if (code <= 69) return '🌧️'         // Rain/drizzle (51-67)
    if (code <= 79) return '🌨️'         // Snow (71-77)
    if (code <= 99) return '⛈️'          // Thunderstorm (80-99)
    return '☁️'                           // Default to cloudy
  }
  
  // --------------------------------------------------------------------------
  // HELPER: Get Wind Direction
  // --------------------------------------------------------------------------
  // Converts wind direction in degrees to cardinal direction (N, NE, E, etc.)
  // 0/360 = North, 90 = East, 180 = South, 270 = West
  const getWindDirection = (degrees) => {
    // Array of cardinal directions, 8 points
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    // Divide 360 degrees into 8 sectors of 45 degrees each
    // Add 22.5 to center each sector (so N is -22.5 to 22.5)
    // Math.floor rounds down to get the index
    // % 8 handles wrap-around (360 degrees = 0 = North)
    const index = Math.floor(((degrees + 22.5) % 360) / 45)
    return directions[index]
  }

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------
  
  return (
    // ========================================================================
    // MAIN PANEL CONTAINER
    // ========================================================================
    // 
    // Positioning:
    // - absolute: Positions relative to parent (main content area)
    // - left-0 top-0 bottom-0: Anchored to left edge, full height
    // - z-30: Above map but below header
    // 
    // Sizing:
    // - w-full sm:w-96: Full width on mobile, 384px on larger screens
    // 
    // Styling:
    // - bg-slate-800: Dark background matching theme
    // - border-r: Right border for separation from map
    // - overflow-y-auto: Scrollable if content exceeds height
    // - shadow-2xl: Large shadow for depth/elevation effect
    // 
    // Animation:
    // - animate-slideIn: Slides in from left (defined in globals.css)
    <div className="h-full w-full sm:w-96 bg-slate-800 border-r border-slate-700 overflow-y-auto shadow-2xl animate-slideIn">
      
      {/* ==================================================================== */}
      {/* HEADER SECTION */}
      {/* ==================================================================== */}
      {/* 
        The header contains:
        - Beach illustration/gradient bar at top
        - Close button
        - Beach name
        
        The gradient bar provides visual interest and indicates water quality
      */}
      <div className="relative">
        {/* 
          Colored header bar - color changes based on status
          This creates a visual indicator at the top of the panel
        */}
        <div className={`h-24 ${statusConfig.bgColor} relative overflow-hidden`}>
          {/* 
            Decorative wave pattern using SVG
            Creates a curved bottom edge for visual interest
          */}
          <svg 
            className="absolute bottom-0 left-0 right-0" 
            viewBox="0 0 400 40" 
            preserveAspectRatio="none"
          >
            {/* 
              Path creates a wave shape
              fill="rgb(30 41 59)" matches bg-slate-800
            */}
            <path 
              d="M0 40 L0 20 Q50 0 100 20 T200 20 T300 20 T400 20 L400 40 Z" 
              fill="rgb(30 41 59)"
            />
          </svg>
          
          {/* 
            Decorative shimmer effect
            Creates a subtle animated highlight
          */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
        
        {/* 
          Close button - positioned in top-right corner
          Uses absolute positioning relative to the header
        */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 bg-slate-900/50 hover:bg-slate-900/80 rounded-full text-white transition-colors"
          aria-label="Close panel"
        >
          {/* X icon for close */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        
        {/* 
          Beach name and code
          Positioned to overlap the colored header and content area
        */}
        <div className="px-5 -mt-6 relative">
          <h2 className="text-2xl font-bold text-white mb-1">
            {beach.site}
          </h2>
          <p className="text-slate-400 text-sm">
            {/* Display region and code, e.g., "False Bay - CS35" */}
            {beach.region} &bull; {beach.code}
          </p>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* CONTENT SECTION */}
      {/* ==================================================================== */}
      <div className="p-5 space-y-5">
        
        {/* ------------------------------------------------------------------ */}
        {/* WATER QUALITY STATUS CARD */}
        {/* ------------------------------------------------------------------ */}
        {/* 
          Main status indicator showing current water quality
          Color-coded based on status (teal/amber/red)
        */}
        <div className={`${statusConfig.lightBg} border ${statusConfig.borderColor} rounded-2xl p-4`}>
          {/* Status label */}
          <p className={`text-xs font-semibold ${statusConfig.textColor} uppercase tracking-wide mb-2`}>
            Current Water Quality
          </p>
          
          {/* Status icon and text */}
          <div className="flex items-center gap-3">
            {/* 
              Large status icon in a colored circle
              Using the icon from statusConfig
            */}
            <div className={`w-12 h-12 ${statusConfig.bgColor} rounded-full flex items-center justify-center text-white text-xl`}>
              {statusConfig.icon}
            </div>
            <div>
              {/* Main status label */}
              <h3 className="text-lg font-bold text-white">
                {statusConfig.label}
              </h3>
              {/* Risk description based on enterococci levels */}
              <p className="text-sm text-slate-400">
                {riskLevel === 'low' && 'Low risk of illness from swimming'}
                {riskLevel === 'medium' && 'Some risk for sensitive individuals'}
                {riskLevel === 'high' && 'Elevated risk of illness'}
              </p>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* WEATHER FORECAST SECTION */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-slate-700/50 rounded-2xl p-4">
          {/* Section header with water temperature */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Forecast
            </p>
            {/* 
              Water temperature display
              Shows "Water temp: XX.X C" if available
            */}
            {weather && weather.seaTemp && (
              <p className="text-sm text-teal-400 font-medium">
                Water temp: {weather.seaTemp.toFixed(1)} C
              </p>
            )}
          </div>
          
          {/* LOADING STATE */}
          {weatherLoading && (
            <div className="flex items-center justify-center py-8">
              <div className="spinner-sm"></div>
              <span className="ml-2 text-slate-400 text-sm">Loading forecast...</span>
            </div>
          )}
          
          {/* ERROR STATE */}
          {weatherError && (
            <p className="text-slate-400 text-sm text-center py-4">
              {weatherError}
            </p>
          )}
          
          {/* WEATHER DATA */}
          {weather && !weatherLoading && (
            <div className="space-y-3">
              {/* 
                Hourly forecast grid
                Shows next 6 hours of weather data
                
                We slice the hourly arrays to get the relevant hours
                Starting from current hour
              */}
              <div className="grid grid-cols-6 gap-2">
                {/* 
                  Create an array of 6 items and map over it
                  Using the current hour as the starting point
                */}
                {[...Array(6)].map((_, index) => {
                  // Calculate which hour this column represents
                  const currentHour = new Date().getHours()
                  const hour = currentHour + index
                  
                  // Get data for this hour from the weather API response
                  // weather.hourly contains arrays of values for each hour
                  const temp = weather.hourly?.temperature_2m?.[hour]
                  const code = weather.hourly?.weathercode?.[hour]
                  const windSpeed = weather.hourly?.windspeed_10m?.[hour]
                  const windDir = weather.hourly?.winddirection_10m?.[hour]
                  
                  // Skip if data is not available for this hour
                  if (temp === undefined) return null
                  
                  return (
                    // Individual hour column
                    <div key={index} className="text-center">
                      {/* Hour label (e.g., "2pm", "Now" for current) */}
                      <p className="text-xs text-slate-400 mb-1">
                        {index === 0 ? 'Now' : `${hour % 12 || 12}${hour >= 12 ? 'pm' : 'am'}`}
                      </p>
                      
                      {/* Weather icon */}
                      <p className="text-xl mb-1">
                        {getWeatherIcon(code)}
                      </p>
                      
                      {/* Temperature */}
                      <p className="text-sm font-medium text-white">
                        {Math.round(temp)} C
                      </p>
                      
                      {/* Wind speed and direction */}
                      <p className="text-xs text-slate-400 mt-1">
                        {/* Round wind speed to nearest integer */}
                        {Math.round(windSpeed)} km/h
                      </p>
                      <p className="text-xs text-slate-500">
                        {getWindDirection(windDir)}
                      </p>
                    </div>
                  )
                })}
              </div>
              
              {/* Risk level indicators */}
              <div className="flex items-center gap-4 pt-3 border-t border-slate-600">
                {/* Low risk indicator */}
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-teal-500"></div>
                  <span className="text-xs text-slate-400">Low Risk</span>
                </div>
                {/* High risk indicator */}
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-slate-400">High Risk</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* WATER QUALITY DETAILS */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-slate-700/50 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">
            Water Quality Details
          </p>
          
          {/* Stats grid - 2 columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Enterococci Count */}
            <div>
              <p className="text-xs text-slate-400 mb-1">Enterococci</p>
              <p className="text-xl font-bold text-white">
                {beach.enterococciCount}
              </p>
              <p className="text-xs text-slate-500">CFU/100mL</p>
            </div>
            
            {/* 5-Year Compliance Rate */}
            <div>
              <p className="text-xs text-slate-400 mb-1">Compliance</p>
              <p className="text-xl font-bold text-white">
                {beach.percentageCompliance}%
              </p>
              <p className="text-xs text-slate-500">5-year</p>
            </div>
            
            {/* Summer Category */}
            <div>
              <p className="text-xs text-slate-400 mb-1">Summer Rating</p>
              <p className="text-base font-semibold text-teal-400">
                {beach.summer2025Category || 'N/A'}
              </p>
            </div>
            
            {/* 365-Day Category */}
            <div>
              <p className="text-xs text-slate-400 mb-1">365-Day Rating</p>
              <p className="text-base font-semibold text-teal-400">
                {beach['365dayCategory'] || 'N/A'}
              </p>
            </div>
          </div>
          
          {/* Divider */}
          <div className="border-t border-slate-600 my-4"></div>
          
          {/* Sample dates */}
          <div className="space-y-2">
            {/* Most Recent Sample */}
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400">Last Sample</span>
              <span className="text-sm font-medium text-white">
                {formatDate(beach.mostRecentSample)}
              </span>
            </div>
            
            {/* Last Failure Date (if exists) */}
            {beach.dateOfLastFailure && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Last Failure</span>
                <span className="text-sm font-medium text-red-400">
                  {formatDate(beach.dateOfLastFailure)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* RECENT SAMPLES CHART */}
        {/* ------------------------------------------------------------------ */}
        {/* 
          Visual representation of recent sample results
          Shows the last 7 samples as a mini bar chart
        */}
        {beach.sampleResultsByDate && (
          <div className="bg-slate-700/50 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">
              Recent Samples
            </p>
            
            {/* Mini bar chart */}
            <div className="flex items-end gap-1 h-20">
              {/* 
                Convert the sampleResultsByDate object to an array
                Object.entries() gives us [key, value] pairs
                Sort by date (keys) and take the last 7
              */}
              {Object.entries(beach.sampleResultsByDate)
                .sort(([a], [b]) => new Date(a) - new Date(b))
                .slice(-7)
                .map(([date, value], index) => {
                  // Handle null values (no sample taken)
                  if (value === null) {
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        {/* Gray bar for no data */}
                        <div className="w-full bg-slate-600 rounded-t h-2"></div>
                        {/* Date label */}
                        <p className="text-[10px] text-slate-500 mt-1">
                          {new Date(date).getDate()}
                        </p>
                      </div>
                    )
                  }
                  
                  // Calculate bar height as percentage of max (500 CFU)
                  // Math.min ensures we don't exceed 100%
                  const height = Math.min((value / 500) * 100, 100)
                  
                  // Determine bar color based on value
                  // Same thresholds as getRiskLevel
                  const barColor = value <= 40 
                    ? 'bg-teal-500'   // Low risk
                    : value <= 200 
                      ? 'bg-amber-500' // Medium risk
                      : 'bg-red-500'   // High risk
                  
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      {/* Bar with dynamic height and color */}
                      <div 
                        className={`w-full ${barColor} rounded-t transition-all`}
                        style={{ height: `${Math.max(height, 5)}%` }}
                      ></div>
                      {/* Date label (day of month only) */}
                      <p className="text-[10px] text-slate-500 mt-1">
                        {new Date(date).getDate()}
                      </p>
                    </div>
                  )
                })}
            </div>
            
            {/* Chart legend */}
            <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-slate-600">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                <span className="text-[10px] text-slate-500">Good</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                <span className="text-[10px] text-slate-500">Caution</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <span className="text-[10px] text-slate-500">Poor</span>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* INFORMATION LINK */}
        {/* ------------------------------------------------------------------ */}
        <button className="w-full py-3 text-center text-teal-400 hover:text-teal-300 text-sm font-medium transition-colors">
          Learn about water quality testing &rarr;
        </button>
        
      </div>
    </div>
  )
}