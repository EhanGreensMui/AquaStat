// ============================================================================
// MAP COMPONENT
// File: src/app/components/Map.js
// 
// This component renders the interactive Leaflet map showing all beaches.
// It's the main visual element of the application, taking up most of the screen.
//
// Features:
// - Custom colored markers based on water quality status
// - Smooth fly-to animation when a beach is selected
// - Click handling on markers to select beaches
// - Custom styled popups with beach information
//
// Props:
// - beaches: Array of beach objects to display as markers
// - selectedBeach: Currently selected beach (for fly-to animation)
// - onMarkerClick: Callback when a marker is clicked
// ============================================================================

'use client'

// ----------------------------------------------------------------------------
// IMPORTS
// ----------------------------------------------------------------------------

// React hooks for side effects
import { useEffect } from 'react'

// Leaflet React components
// MapContainer: The main map wrapper
// TileLayer: Renders the base map tiles (OpenStreetMap)
// Marker: Renders markers on the map
// Popup: Renders popups attached to markers
// useMap: Hook to access the map instance from child components
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'

// Leaflet library for creating custom icons and map utilities
import L from 'leaflet'

// Leaflet CSS - required for proper map display
import 'leaflet/dist/leaflet.css'

// ----------------------------------------------------------------------------
// LEAFLET ICON FIX
// ----------------------------------------------------------------------------
// 
// This fixes a known issue with Leaflet icons in webpack-based builds.
// The default marker icon URLs point to files that aren't properly bundled.
// We override them to use the official Leaflet CDN URLs.
//
// Without this fix, markers would show broken image icons.
// ----------------------------------------------------------------------------

// Remove the default icon URL getter to prevent the broken URLs
delete L.Icon.Default.prototype._getIconUrl

// Merge new icon URLs into the default options
L.Icon.Default.mergeOptions({
  // High-DPI (retina) version of the marker icon
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  // Standard marker icon
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  // Shadow beneath the marker
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// ----------------------------------------------------------------------------
// CUSTOM MARKER ICON CREATOR
// ----------------------------------------------------------------------------
// 
// Creates a custom div-based icon for markers.
// The icon is a colored teardrop shape with a white dot in the center.
// Color indicates water quality status.
//
// Using divIcon instead of the default icon allows us to:
// 1. Control colors dynamically based on status
// 2. Style with CSS for animations and effects
// 3. Add custom shapes beyond the default pin
//
// Parameters:
// - status: string ('healthy', 'caution', or 'unsafe')
//
// Returns: L.divIcon instance
// ----------------------------------------------------------------------------
const createCustomIcon = (status) => {
  // Map status values to colors
  // These colors match our theme and status indicators
  const colors = {
    healthy: '#14b8a6',  // Teal-500 - matches healthy status throughout app
    caution: '#f59e0b',  // Amber-500 - matches caution status
    unsafe: '#ef4444',   // Red-500 - matches unsafe status
  }
  
  // Get the color for this status, default to healthy (teal)
  const color = colors[status] || colors.healthy
  
  // Create and return the divIcon
  return L.divIcon({
    // CSS class for the marker container
    // 'custom-marker' allows us to add global styles if needed
    className: 'custom-marker',
    
    // HTML string that creates the marker visual
    // This creates a teardrop shape using CSS border-radius and rotation
    html: `
      <div style="
        background-color: ${color};
        width: 28px;
        height: 28px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 3px 10px rgba(0,0,0,0.4);
        position: relative;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(45deg);
        "></div>
      </div>
    `,
    
    // Size of the icon in pixels [width, height]
    iconSize: [28, 28],
    
    // Point of the icon that corresponds to marker's location
    // [14, 28] means bottom-center of the icon (tip of teardrop)
    iconAnchor: [14, 28],
    
    // Point from which the popup should open relative to iconAnchor
    // [0, -28] means popup opens above the marker
    popupAnchor: [0, -28],
  })
}

// ============================================================================
// MAP CONTROLLER COMPONENT
// ============================================================================
// 
// This is a child component that handles map animations.
// It uses the useMap hook to access the Leaflet map instance.
// When selectedBeach changes, it smoothly flies to that beach's location.
//
// We use a separate component because useMap must be called from
// within a MapContainer child component.
//
// Props:
// - selectedBeach: The beach to fly to (or null)
// ============================================================================

function MapController({ selectedBeach }) {
  // Get the Leaflet map instance
  // This hook only works inside MapContainer's children
  const map = useMap()
  
  // Effect that runs when selectedBeach changes
  useEffect(() => {
    // Only fly if a beach is selected and has coordinates
    if (selectedBeach && selectedBeach.lat && selectedBeach.lng) {
      // flyTo creates a smooth animated pan and zoom
      // Parameters:
      // 1. [lat, lng] - Destination coordinates
      // 2. zoom level - 14 is close enough to see detail
      // 3. options - duration controls animation speed
      map.flyTo([selectedBeach.lat, selectedBeach.lng], 14, {
        duration: 1.5  // Animation takes 1.5 seconds
      })
    }
  }, [selectedBeach, map]) // Re-run when selectedBeach or map changes
  
  // This component doesn't render anything visible
  // It only controls the map behavior
  return null
}

// ============================================================================
// MAIN MAP COMPONENT
// ============================================================================

export default function Map({ beaches, selectedBeach, onMarkerClick }) {
  // Cape Town city center coordinates
  // Used as the initial center point when the map loads
  const center = [-33.9249, 18.4241]
  
  return (
    // Main container with full width and height
    // The map fills its parent container completely
    <div className="w-[full] h-full">
      
      {/* ================================================================== */}
      {/* MAP CONTAINER */}
      {/* ================================================================== */}
      {/* 
        MapContainer is the main Leaflet map wrapper.
        It initializes the map with the given options.
        
        Props:
        - center: Initial center coordinates [lat, lng]
        - zoom: Initial zoom level (11 shows Cape Town area)
        - scrollWheelZoom: Allow zooming with mouse wheel
        - className: CSS classes for styling
        - style: Inline styles (minHeight ensures map is visible)
      */}
      <MapContainer
        center={center}
        zoom={11}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ minHeight: '100%' }}
      >
        {/* ================================================================ */}
        {/* TILE LAYER (Base Map) */}
        {/* ================================================================ */}
        {/* 
          TileLayer renders the map imagery.
          We use OpenStreetMap tiles which are free and don't require an API key.
          
          For a darker theme that matches our UI, we could use:
          - CartoDB Dark Matter: https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png
          - Stadia Alidade Smooth Dark: https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png
          
          For now, we use the standard OSM tiles for better visibility of geography.
          
          Props:
          - attribution: Required credit to OpenStreetMap
          - url: Template URL for tile images
            {s}: Subdomain (a, b, c) for load balancing
            {z}: Zoom level
            {x}, {y}: Tile coordinates
        */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* ================================================================ */}
        {/* MAP CONTROLLER */}
        {/* ================================================================ */}
        {/* 
          This component handles fly-to animation when a beach is selected.
          It must be inside MapContainer to access the map instance.
        */}
        <MapController selectedBeach={selectedBeach} />
        
        {/* ================================================================ */}
        {/* BEACH MARKERS */}
        {/* ================================================================ */}
        {/* 
          Map over all beaches and create a marker for each one.
          Each marker shows the beach's water quality status through its color.
        */}
        {beaches.map((beach) => (
          <Marker
            key={beach.id}
            // Position the marker at the beach's coordinates
            position={[beach.lat, beach.lng]}
            // Use our custom colored icon based on status
            icon={createCustomIcon(beach.status)}
            // Event handlers for marker interactions
            eventHandlers={{
              // When marker is clicked, call the parent's handler
              click: () => onMarkerClick(beach),
            }}
          >
            {/* ============================================================ */}
            {/* MARKER POPUP */}
            {/* ============================================================ */}
            {/* 
              Popup appears when user clicks a marker.
              Shows quick info about the beach.
              
              Note: In the new design, clicking a marker opens the detail panel,
              but we keep the popup as a quick preview option.
            */}
            <Popup>
              {/* Popup content container with min width for readability */}
              <div className="min-w-[200px]">
                
                {/* Beach name */}
                <h3 className="font-bold text-base text-gray-800 mb-1">
                  {beach.site}
                </h3>
                
                {/* Region subtitle */}
                <p className="text-sm text-gray-500 mb-3">
                  {beach.region}
                </p>
                
                {/* Stats row */}
                <div className="flex items-center gap-4 text-sm">
                  {/* Enterococci count with colored indicator */}
                  <div className="flex items-center gap-1">
                    {/* 
                      Small colored dot matching status
                      We determine color based on the beach's status
                    */}
                    <div className={`w-2 h-2 rounded-full ${
                      beach.status === 'healthy' ? 'bg-teal-500' :
                      beach.status === 'caution' ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}></div>
                    <span className="text-gray-700">
                      {beach.enterococciCount} CFU
                    </span>
                  </div>
                  
                  {/* Compliance percentage */}
                  <span className="text-gray-500">
                    {beach.percentageCompliance}%
                  </span>
                </div>
                
                {/* View details button */}
                <button
                  onClick={() => onMarkerClick(beach)}
                  className="mt-3 w-full py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}